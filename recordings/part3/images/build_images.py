"""Shrinks the recorded pictures into the files the figures load."""
import json, sys, torch, numpy as np
from PIL import Image
OUT = sys.argv[1]; MED = OUT + '/media/'
O = lambda n: Image.open(f'out/{n}.png').convert('RGB')
def put(n, size, q=74, src=None): O(src or n).resize((size, size), Image.LANCZOS).save(f'{MED}{n}.webp', quality=q)
for p in ('fox', 'room'):
    for i in [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21, 25, 29]:
        for k in 'nx': put(f'den-{p}-{k}{i:02d}', 480, 45 if k == 'n' and i < 12 else 70)
    put(f'den-{p}-final', 560, 80)
z = torch.load('out/den-fox.pt')['xs'][-1][0].float().numpy()
for c in range(4):
    v = z[c]; a, b = np.percentile(v, [1, 99]); t = np.clip((v - a) / (b - a), 0, 1)[..., None]; lo, hi = np.array([20, 50, 143.]), np.array([255, 255, 255.]); Image.fromarray((lo + (hi - lo) * t).astype(np.uint8)).save(f'{MED}latent-{c}.webp', quality=80)
for k in ('bike', 'sign'):
    for g in (1, 3, 7, 15):
        for s in (1, 2, 3): put(f'{k}-g{g}-s{s}', 400)
put('edit-src', 560); src = np.asarray(O('edit-src')).astype(float)
for s in (30, 45, 60, 75, 90):
    put(f'edit-{s}', 560); d = np.abs(np.asarray(O(f'edit-{s}')).astype(float) - src).mean(2); Image.fromarray(np.clip(d * 2, 0, 255).astype(np.uint8)).resize((560, 560), Image.LANCZOS).save(f'{MED}edit-{s}-diff.webp', quality=60); print(s, 'mean change', round(d.mean(), 1))
for i in range(8): put(f'fr-{i}', 480)
for i in range(1, 13): put(f'ch-{i}', 480)
TXT = dict(none=('Nothing', 'Straight from the image model.'), site=('Posted on a website', 'The site saved a new copy and dropped the label. Many sites do.'), shot=('Someone took a screenshot', 'A screenshot copies the pixels and nothing else.'), small=('Shrunk to half size', 'The pattern was tied to the exact pixel grid. Shrinking mixes neighboring pixels, and the pattern is lost.'), crop=('Cropped at the edges', 'The detector looks for the pattern from the top left corner, and that corner has moved.'), tilt=('Turned by three degrees', 'The turn is small, but the detector no longer finds its grid.'), redraw=('Lightly redrawn by an image model', 'The model added a little noise and removed it again. The scene looks almost the same, but every pixel is new.'), photo=('It never had a mark', 'This is the same picture without a mark. An unmarked picture may be real, or made by a tool that adds nothing.'))
out = []
for r in json.load(open('out/mark.json')):
    im = Image.open(f"out/mark-{r['id']}.bin").convert('RGB'); im.thumbnail((400, 400)); im.save(f"{MED}mark-{r['id']}.webp", quality=74)
    l, n = TXT[r['id']]; out.append(dict(r, label=l, note=n, found=r['bits'] >= 28))
json.dump(out, open(OUT + '/mark.json', 'w'), ensure_ascii=False); print(out)
