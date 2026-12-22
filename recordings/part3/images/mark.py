"""Puts a label and a watermark into a picture, then does to the file what people do to files."""
import json, io, sys, numpy as np, pywt, cv2
from PIL import Image, PngImagePlugin
from imwatermark import WatermarkEncoder, WatermarkDecoder
src = Image.open('out/edit-src.png').convert('RGB'); BITS = [int(b) for b in f'{0xF3A19C52:032b}']
e = WatermarkEncoder(); e.set_watermark('bits', BITS); wm = Image.fromarray(e.encode(np.asarray(src)[:, :, ::-1].copy(), 'dwtDctSvd')[:, :, ::-1])
info = PngImagePlugin.PngInfo(); info.add_itxt('XML:com.adobe.xmp', '<x:xmpmeta xmlns:x="adobe:ns:meta/"><Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType></x:xmpmeta>')
def png(im, meta=False): b = io.BytesIO(); im.save(b, 'PNG', **({'pnginfo': info} if meta else {})); return b.getvalue()
def jpg(im, q): b = io.BytesIO(); im.save(b, 'JPEG', quality=q); return b.getvalue()
w, h = wm.size
def check(b):
    im = Image.open(io.BytesIO(b)); meta = 'trainedAlgorithmicMedia' in str(im.info); d = WatermarkDecoder('bits', 32); r = d.decode(np.asarray(im.convert('RGB'))[:, :, ::-1].copy(), 'dwtDctSvd'); return meta, int(sum(int(x) == y for x, y in zip(r, BITS)))
C = dict(none=png(wm, True), site=jpg(wm, 85), shot=png(wm), small=jpg(wm.resize((w // 2, h // 2), Image.LANCZOS), 85), crop=png(wm.crop((60, 40, w - 20, h - 60))), tilt=png(wm.rotate(3, resample=Image.BICUBIC).crop((40, 40, w - 40, h - 40))))
if len(sys.argv) > 1: C['redraw'] = open('out/redraw.png', 'rb').read()
C['photo'] = png(src)
out = []
for k, b in C.items(): m, n = check(b); out.append(dict(id=k, meta=m, bits=n)); print(k, m, n); open(f'out/mark-{k}.bin', 'wb').write(b)
wm.save('out/wm.png'); json.dump(out, open('out/mark.json', 'w'))
