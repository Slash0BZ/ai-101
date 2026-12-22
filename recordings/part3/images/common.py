import torch, time
from diffusers import StableDiffusionXLPipeline
torch.set_num_threads(4)
def load():
    t=time.time()
    p=StableDiffusionXLPipeline.from_pretrained("../../models/sdxl", torch_dtype=torch.bfloat16)
    print('load',time.time()-t,flush=True); return p
