"""Lesson 11: fill a run of blanks in a chosen number of passes, keeping the surest words first.

RoBERTa-large (2019) is not a diffusion language model, but it fills blanks the way one does, and it is small enough to inspect.
"""

import json, sys

import torch
from transformers import RobertaForMaskedLM, RobertaTokenizer

D = "../models/roberta"
tok = RobertaTokenizer(D + "/vocab.json", D + "/merges.txt")
model = RobertaForMaskedLM.from_pretrained(D).eval()
MASK = tok.mask_token_id
TEXTS = [
    ("exam", "Maya missed the exam because", 9, " She asked the professor for a second chance."),
    ("library", "The library was closed, so we", 9, " and finished our homework there."),
    ("rain", "It rained all morning.", 9, " By the evening the streets were dry again."),
]


@torch.no_grad()
def fill(before, n, after, passes):
    a = tok.encode(before, add_special_tokens=False)
    ids = torch.tensor([[0] + a + [MASK] * n + tok.encode(after, add_special_tokens=False) + [2]])
    at = torch.arange(len(a) + 1, len(a) + 1 + n)
    frames = []
    for k in range(passes):
        p = model(ids).logits[0, at].softmax(-1)
        p[:, [0, 1, 2, 3, MASK]] = 0
        best, word = p.max(-1)
        # Every blank gets a guess, then all but the surest are blanked again for the next pass.
        keep = round(n * (k + 1) / passes)
        kept = best.topk(keep).indices
        frames.append([[tok.decode([w]), int(i in kept)] for i, w in enumerate(word.tolist())])
        ids[0, at] = MASK
        ids[0, at[kept]] = word[kept]
    return frames


out = []
for key, a, n, b in TEXTS:
    runs = {str(k): fill(a, n, b, k) for k in (1, 3, 9)}
    out.append({"id": key, "before": a, "blanks": n, "after": b, "runs": runs})
    for k, f in runs.items():
        print(key, k, a + "".join(w for w, _ in f[-1]) + b)
        if "-v" in sys.argv:
            for r in f:
                print("    ", " ".join(w.strip() if s else f"({w.strip()})" for w, s in r))
json.dump(out, open("../../src/data/part2/fill.json", "w"), ensure_ascii=False)
