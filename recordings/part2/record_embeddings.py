"""Lesson 6: similarity of sentence pairs, a map of animals, and photos matched to captions."""

import json, sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent.parent))
from embed import emb  # noqa: E402

OUT = Path("../../src/data/part2")
PAIRS = [
    ["My laptop won't start", "The computer is not turning on"],
    ["The patient is allergic to penicillin", "The patient is not allergic to penicillin"],
    ["How do I drop a class?", "Withdrawal deadlines for courses"],
    ["The dog bit the man", "The man bit the dog"],
    ["The cat sat on the mat", "Le chat est assis sur le tapis"],
    ["I went to the bank to deposit a cheque", "We sat on the bank of the river"],
    ["The meeting starts at 9 am", "The meeting starts at 9 pm"],
    ["My phone battery dies fast", "Quarterly profits rose by four percent"],
]
pairs = []
for a, b in PAIRS:
    v = emb([a, b])
    pairs.append({"a": a, "b": b, "score": round(float(v[0] @ v[1]), 2), "bars": [[round(float(x) * 1000) for x in u] for u in v]})

ANIMALS = "mouse cat rabbit dog wolf horse elephant whale shark goldfish crocodile tiger duck eagle spider snake dolphin sheep".split()
AXES = {
    "sea": [["an animal that lives on land", "a land animal"], ["an animal that lives in the sea", "a sea animal"]],
    "danger": [["a harmless pet", "a gentle animal"], ["a dangerous animal", "a deadly predator"]],
    "farm": [["a wild animal"], ["a farm animal"]],
    "size": [["a tiny animal", "a very small animal"], ["a huge animal", "a giant animal"]],
}
v = emb([f"a {a}" for a in ANIMALS])
axes = {}
for k, (low, high) in AXES.items():
    d = emb(high).mean(0) - emb(low).mean(0)
    p = v @ d / np.linalg.norm(d)
    axes[k] = [round(float(x), 3) for x in (p - p.min()) / (p.max() - p.min())]
sim = v @ v.T
near = [[[int(j), round(float(sim[i, j]), 2)] for j in np.argsort(-sim[i]) if j != i][:3] for i in range(len(ANIMALS))]
json.dump({"pairs": pairs, "animals": ANIMALS, "axes": axes, "near": near}, open(OUT / "embeddings.json", "w"), ensure_ascii=False)

# Photos and captions in one space, with CLIP. The photos ship with scikit-image and are free to reuse.
import open_clip, skimage, torch  # noqa: E402
from PIL import Image  # noqa: E402

PHOTOS = {"cat": "chelsea.png", "coffee": "coffee.png", "rocket": "rocket.jpg", "coins": "coins.png", "motorcycle": "motorcycle_left.png", "galaxies": "hubble_deep_field.jpg", "moon": "moon.png", "grass": "grass.png"}
CAPTIONS = ["a cat", "something warm to drink", "a launch into space", "distant galaxies", "a planet with craters", "a vehicle with two wheels", "money", "a dog"]
m, _, prepare = open_clip.create_model_and_transforms("ViT-B-32-quickgelu", pretrained="../models/clip-vit-b-32.pt")
m.eval()
src = Path(skimage.__file__).parent / "data"
images = []
for name, f in PHOTOS.items():
    im = Image.open(src / f).convert("RGB")
    images.append(prepare(im))
    w, h = im.size
    s = min(w * 3, h * 4)  # largest 4:3 crop
    cw, ch = s // 3, s // 4
    im.crop(((w - cw) // 2, (h - ch) // 2, (w + cw) // 2, (h + ch) // 2)).resize((400, 300), Image.LANCZOS).save(OUT / f"photo-{name}.webp", quality=78)
with torch.no_grad():
    a = m.encode_image(torch.stack(images))
    b = m.encode_text(open_clip.get_tokenizer("ViT-B-32-quickgelu")(CAPTIONS))
s = (b / b.norm(dim=-1, keepdim=True)) @ (a / a.norm(dim=-1, keepdim=True)).T
json.dump({"photos": list(PHOTOS), "captions": [{"text": c, "scores": [round(float(x), 2) for x in row]} for c, row in zip(CAPTIONS, s)]}, open(OUT / "photos.json", "w"))
for c, row in zip(CAPTIONS, s):
    print(c, [(list(PHOTOS)[i], round(float(row[i]), 2)) for i in row.argsort(descending=True)[:3]])
