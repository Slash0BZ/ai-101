"""Lesson 8: how surprised four sizes of GPT-2 are by the same text. Usage: python record_loss.py small|medium|large|xl"""

import json, re, sys
from pathlib import Path

import numpy as np

from inside import encode, load, look, words

# Written for this lesson, so none of it can be in the training data.
SHOWN = [
    "The library closes at eight on Saturday, so I packed my bag, turned off the lamp and walked home in the rain.",
    "The library closes at eight on Saturday, so I packed my violin, turned off the volcano and walked home in the soup.",
]
size = sys.argv[1]
m = load(size)
root = Path(__file__).parent.parent.parent


def loss(ids):
    lg = look(m, ids)[0][:-1].astype(np.float64)
    lg -= lg.max(-1, keepdims=True)
    p = lg - np.log(np.exp(lg).sum(-1, keepdims=True))
    return -p[np.arange(len(ids) - 1), ids[1:]]


out = {"size": size, "params": int(sum(v.size for v in m.P.values())), "shown": []}
for s in SHOWN:
    ids = encode(s)
    out["shown"].append({"words": words(ids), "loss": [None] + [round(float(x), 2) for x in loss(ids)]})
# The prose of the Part 1 lessons of this course, written years after GPT-2.
text = []
for name in ["what-an-ai-engineer-does", "one-token-at-a-time", "tokens-and-the-context-window", "how-models-fail"]:
    body = (root / f"src/content/docs/lessons/{name}.mdx").read_text().split("---", 2)[2]
    for para in body.split("\n\n"):
        if re.match(r"[A-Z*]", para) and not re.search(r"[<>{}|]|\]\(", para):
            text.append(para.replace("*", "").strip())
ids = encode("\n\n".join(text))
all_ = np.concatenate([loss(ids[i : i + 512]) for i in range(0, len(ids) - 400, 512)])
out["course"] = {"tokens": len(all_), "loss": round(float(all_.mean()), 3)}
print(out["size"], out["params"], out["course"], [round(float(np.mean(s["loss"][1:])), 2) for s in out["shown"]])
json.dump(out, open(root / f"recordings/out/part2/loss-{size}.json", "w"), ensure_ascii=False)
