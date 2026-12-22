"""Records every Stable Diffusion XL image used in lessons 12 and 13. About 70 minutes on four CPU cores."""
import sys, os, time, torch
from common import load
from diffusers import EulerDiscreteScheduler, DPMSolverMultistepScheduler, StableDiffusionXLImg2ImgPipeline
p = load(); euler = p.scheduler
dpm = DPMSolverMultistepScheduler.from_config(euler.config, use_karras_sigmas=True)
i2i = StableDiffusionXLImg2ImgPipeline(**p.components)
NEG = "blurry, low quality, deformed"
gen = lambda s: torch.Generator().manual_seed(s)
def done(f): return os.path.exists(f'out/{f}.png')
def make(name, prompt, seed, g=7, steps=20, size=768, neg=NEG, sched=None, **k):
    if done(name): return
    t = time.time(); p.scheduler = sched or dpm
    r = p(prompt, negative_prompt=neg if g > 1 else None, height=size, width=size, num_inference_steps=steps, guidance_scale=g, generator=gen(seed), **k)
    r.images[0].save(f'out/{name}.png'); print(name, round(time.time() - t), flush=True)
def edit(name, src, prompt, seed, strength, g=7, steps=20):
    if done(name): return
    from PIL import Image
    i2i.scheduler = dpm
    i2i(prompt, image=Image.open(f'out/{src}.png').convert('RGB'), strength=strength, negative_prompt=NEG, num_inference_steps=steps, guidance_scale=g, generator=gen(seed)).images[0].save(f'out/{name}.png'); print(name, flush=True)
@torch.no_grad()
def dec(lat):
    v = p.vae; x = v.decode((lat / v.config.scaling_factor).to(torch.bfloat16)).sample
    return p.image_processor.postprocess(x.float())[0]
def denoise(name, prompt, seed, steps=30):
    if done(f'{name}-x{steps-1:02d}'): return
    p.scheduler = euler; tr = []
    lat0 = torch.randn((1, 4, 96, 96), generator=gen(seed), dtype=torch.bfloat16)
    def cb(pipe, i, t, kw): tr.append(kw['latents'].float().clone()); return kw
    p(prompt, negative_prompt=NEG, height=768, width=768, num_inference_steps=steps, guidance_scale=7, latents=lat0.clone(), callback_on_step_end=cb, output_type='latent')
    s = euler.sigmas.float(); xs = [lat0.float() * euler.init_noise_sigma] + tr
    torch.save({'xs': xs, 'sigmas': s}, f'out/{name}.pt')
    for i in [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21, 25, 29]:
        x0 = xs[i] - s[i] * (xs[i + 1] - xs[i]) / (s[i + 1] - s[i])
        dec(xs[i] / (s[i] ** 2 + 1) ** .5).save(f'out/{name}-n{i:02d}.png'); dec(x0).save(f'out/{name}-x{i:02d}.png')
    dec(xs[-1]).save(f'out/{name}-final.png'); print(name, flush=True)

make('desk', 'photo of a student desk seen from above at an angle, an open laptop, a white coffee mug, a stack of three books, a potted plant, a pair of glasses, a yellow pencil, daylight', 11, size=1024, steps=22)
denoise('den-fox', 'photo of a red fox sitting on a wooden bridge in a misty forest', 3)
make('edit-src', 'photo of a wooden park bench and, next to it, a red bicycle, in front of a brick library building, green lawn, summer', 22)
for st in (.3, .45, .6, .75, .9): edit(f'edit-{round(st*100)}', 'edit-src', 'photo of a wooden park bench and, next to it, a red bicycle, in front of a brick library building, deep snow, winter', 21, st)
for i in range(8): make(f'fr-{i}', 'photo of a small wooden sailboat with a red sail on a calm lake, side view, mountains behind', 100 + i, size=640, steps=18)
prev = 'fr-0'
for i in range(1, 13): edit(f'ch-{i}', prev, 'photo of a small wooden sailboat with a red sail on a calm lake, side view, mountains behind', 200 + i, .4, steps=18); prev = f'ch-{i}'
for key, pr in (('bike', 'photo of a red bicycle leaning on a yellow wall, next to a blue door'), ('sign', 'photo of a wooden sign outside a building that says "FERNBROOK LIBRARY"')):
    for g in (1, 3, 7, 15):
        for s in (1, 2, 3): make(f'{key}-g{g}-s{s}', pr, s, g=g, steps=18, size=640, neg=None)
denoise('den-room', 'photo of a cozy reading corner with a green armchair, a lamp and a bookshelf', 8)
import subprocess; subprocess.run([sys.executable, 'mark.py']); edit('redraw', 'wm', 'photo of a wooden park bench and, next to it, a red bicycle, in front of a brick library building, green lawn, summer', 77, .3)
print('ALL DONE')
