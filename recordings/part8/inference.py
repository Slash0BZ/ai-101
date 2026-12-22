"""Measurements for lesson 38 that need PyTorch: the KV cache and speculative decoding.

Usage: python inference.py SMALL_DIR LARGE_DIR OUT_DIR
SMALL_DIR holds Gemma 3 270M and LARGE_DIR Gemma 3 1B, both converted from GGUF.
"""
import json
import sys
import time
from pathlib import Path

import torch

from lora import chat, load

small_path, large_path, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
PROMPTS = [
    ("copy", "Rewrite code", "Rename the variable x to total in this function and return only the code.\n\ndef add_all(values):\n    x = 0\n    for v in values:\n        x = x + v\n    return x"),
    ("fact", "Explain", "Explain in three sentences why the sky is blue."),
    ("story", "Tell a story", "Write the first three sentences of a story about a lighthouse keeper who finds a robot."),
]


@torch.no_grad()
def greedy(tok, model, ids, n, cache=True):
    ids = list(ids)
    new, past = [], None
    feed = torch.tensor([ids])
    for _ in range(n):
        o = model(input_ids=feed, past_key_values=past, use_cache=cache, logits_to_keep=1)
        t = int(o.logits[0, -1].argmax())
        if t in (1, 106):
            break
        new.append(t)
        if cache:
            past, feed = o.past_key_values, torch.tensor([[t]])
        else:
            feed = torch.tensor([ids + new])
    return new


tok, large = load(large_path)
_, small = load(small_path)
ids = tok(chat("Summarize why libraries matter to students. " * 45 + "Write one long paragraph."), add_special_tokens=False).input_ids
timing = {"prompt": len(ids)}
for name, cache in (("on", True), ("off", False)):
    t = time.time()
    timing["write"] = len(greedy(tok, large, ids, 40, cache))
    timing[name] = round(time.time() - t, 1)
print(timing, flush=True)

runs = []
for key, label, prompt in PROMPTS:
    base = tok(chat(prompt), add_special_tokens=False).input_ids
    answer = greedy(tok, large, base, 70)
    # What the small model would guess from every point of the answer. All points are run as one batch.
    seqs = [base + answer[:p] for p in range(len(answer))]
    longest = max(map(len, seqs))
    grid = torch.tensor([[0] * (longest - len(s)) + s for s in seqs])
    mask = torch.tensor([[0] * (longest - len(s)) + [1] * len(s) for s in seqs])
    with torch.no_grad():
        g = small.generate(input_ids=grid, attention_mask=mask, max_new_tokens=8, min_new_tokens=8, do_sample=False, top_k=None, top_p=None)
    drafts = g[:, longest:].tolist()
    show = lambda t: tok.decode([t])
    runs.append({"id": key, "label": label, "prompt": prompt, "tokens": [show(t) for t in answer], "drafts": [[show(t) for t in d] for d in drafts]})
    print(label, len(answer), tok.decode(answer), flush=True)
(out / "speculate.json").write_text(json.dumps({"runs": runs, "kv": timing}, ensure_ascii=False))
# One block of 32 neighboring weights, the unit that shares a scale when llama.cpp rounds them.
block = large.model.layers[12].mlp.down_proj.weight[100, :32].float().tolist()
(out / "weights.json").write_text(json.dumps([round(w, 5) for w in block]))
