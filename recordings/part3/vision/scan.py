from PIL import Image, ImageFilter
import numpy as np
im=Image.open('out/form-clean.png').convert('RGB').rotate(1.6,resample=Image.BICUBIC,fillcolor=(120,112,100)).filter(ImageFilter.GaussianBlur(.7))
a=np.asarray(im).astype(np.float32); h,w,_=a.shape; g=np.linspace(1.0,.84,w)[None,:,None]*np.linspace(.97,1,h)[:,None,None]
a=a*g+np.random.default_rng(1).normal(0,5,a.shape); Image.fromarray(a.clip(0,255).astype(np.uint8)).save('out/form.png')
