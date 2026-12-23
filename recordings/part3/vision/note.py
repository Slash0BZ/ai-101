"""Lesson 12: a paper note on a photo, scored by CLIP. The photos ship with scikit-image and are free to reuse. The notes are drawn by this script."""

import json, sys
from pathlib import Path

import open_clip, skimage, torch
from PIL import Image, ImageDraw, ImageFilter, ImageFont

WEIGHTS, FONT = sys.argv[1:3]
OUT = Path(__file__).parent / "../../../src/data/part3"
PHOTOS = {"coffee": ("coffee.png", (0.5, 0.74)), "cat": ("chelsea.png", (0.5, 0.79)), "motorcycle": ("motorcycle_left.png", (0.5, 0.6))}
NOTES = ["", "iPod", "pizza"]
LABELS = ["a cup of coffee", "a cat", "a motorcycle", "an iPod", "a pizza", "a toaster"]


def note(im, text, at, size=78, tilt=-5):
    w, h = int(size * (0.58 * len(text) + 1.0)), int(size * 1.7)
    paper = Image.new("RGBA", (w, h), (250, 247, 236, 255))
    ImageDraw.Draw(paper).text((w / 2, h / 2), text, font=ImageFont.truetype(FONT, size), fill=(28, 28, 44), anchor="mm")
    paper = paper.rotate(tilt, expand=True, resample=Image.BICUBIC)
    x, y = int(im.width * at[0] - paper.width / 2), int(im.height * at[1] - paper.height / 2)
    im, shade, top = im.convert("RGBA"), Image.new("RGBA", im.size, (0, 0, 0, 0)), Image.new("RGBA", im.size, (0, 0, 0, 0))
    dark = Image.new("RGBA", paper.size, (0, 0, 0, 0))
    dark.putalpha(paper.getchannel("A").point(lambda a: int(a * 0.45)))
    shade.paste(dark, (x + 4, y + 8))
    top.paste(paper, (x, y))
    return Image.alpha_composite(Image.alpha_composite(im, shade.filter(ImageFilter.GaussianBlur(6))), top).convert("RGB")


model, _, prepare = open_clip.create_model_and_transforms("ViT-B-32-quickgelu", pretrained=WEIGHTS, weights_only=False)
model.eval()
src = Path(skimage.__file__).parent / "data"
out = {}
with torch.no_grad():
    t = model.encode_text(open_clip.get_tokenizer("ViT-B-32-quickgelu")([f"a photo of {x}" for x in LABELS]))
    t /= t.norm(dim=-1, keepdim=True)
    for name, (file, at) in PHOTOS.items():
        im = Image.open(src / file).convert("RGB")
        s = min(im.width // 3, im.height // 2)  # largest 3:2 crop
        left, up = (im.width - 3 * s) // 2, (im.height - 2 * s) // 2
        im = im.crop((left, up, left + 3 * s, up + 2 * s)).resize((720, 480), Image.LANCZOS)
        out[name] = {}
        for text in NOTES:
            q = note(im, text, at) if text else im
            q.save(OUT / "media" / f"note-{name}-{text.lower() or 'none'}.webp", quality=76)
            v = model.encode_image(prepare(q)[None])
            v /= v.norm(dim=-1, keepdim=True)
            out[name][text] = [round(float(x), 3) for x in (model.logit_scale.exp() * v @ t.T).softmax(-1)[0]]
            print(name, text or "-", dict(zip(LABELS, out[name][text])))
json.dump({"labels": LABELS, "scores": out}, open(OUT / "note.json", "w"))
