"""Lesson 7: what four attention heads of GPT-2 Large look at, and what the model would say after each layer."""

import json

import numpy as np

from inside import HEADS, encode, load, look, soft, tb, words

OUT = "../../src/data/part2/"
SENTENCES = {
    "leo": "Maya lent Leo her bike because he had missed the bus",
    "keys": "The keys to the old cabinet are on the table",
    "rivera": "Ask Dr Rivera about the exam, because Dr Rivera wrote it",
    "library": "The library closes early on Sunday, so the students leave before it closes",
}
# (layer, head), counted from zero. Found by comparing all 720 heads on these sentences.
HEADS_SHOWN = {"previous": (14, 1), "about": (10, 7), "repeat": (32, 0), "first": (28, 10)}
PROMPTS = ["The capital of Australia is", "The opposite of hot is", "Maya put the milk back in the", "Q: What is the capital of France?\nA: The capital of France is"]

m = load("large")
r2 = lambda a: [[round(float(x), 2) for x in row[: i + 1]] for i, row in enumerate(a)]

out = []
for key, text in SENTENCES.items():
    ids = encode(text)
    _, share, _ = look(m, ids)
    out.append({"id": key, "words": words(ids), "shares": {k: r2(share[l, h]) for k, (l, h) in HEADS_SHOWN.items()}})

# The working behind one row: how well the word "are" matches each earlier word, before and after softmax.
ids = encode(SENTENCES["keys"])
_, share, states = look(m, ids)
l, h = HEADS_SHOWN["about"]
at = words(ids).index(" are")
b = f"h_._{l}/"
q = m.ln(states[l], b + "ln_1") @ m.P[b + "attn/c_attn/weight"] + m.P[b + "attn/c_attn/bias"][0]
d = 1280 // HEADS["large"]
q, k, _ = [z.reshape(len(ids), HEADS["large"], d)[:, h] for z in np.split(q, 3, -1)]
scores = k[: at + 1] @ q[at] / d**0.5
check = np.exp(scores - scores.max())
assert np.allclose(check / check.sum(), share[l, h, at, : at + 1], atol=1e-3)
match = {"sentence": "keys", "at": at, "size": d, "scores": [round(float(s), 1) for s in scores], "shares": [round(float(s), 3) for s in share[l, h, at, : at + 1]]}
json.dump({"heads": {k: [a + 1, b + 1] for k, (a, b) in HEADS_SHOWN.items()}, "sentences": out, "match": match}, open(OUT + "attention.json", "w"), ensure_ascii=False)

layers = []
for p in PROMPTS:
    _, _, states = look(m, encode(p))
    rows = []
    for s in states:
        pr = soft(m.ln(s[-1], "ln_f") @ m.wte.T)
        rows.append([[tb(i).decode("utf8", "replace"), round(float(pr[i]), 3)] for i in np.argsort(-pr)[:4]])
    layers.append({"prompt": p, "rows": rows})
json.dump(layers, open(OUT + "layers.json", "w"), ensure_ascii=False)
