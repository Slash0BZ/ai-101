"""Fine-tune Gemma 3 270M for lesson 36. Usage: python finetune.py MODEL_DIR OUT_DIR curve|clock|merge|heavy|mixed"""
import json
import random
import sys
import time
from pathlib import Path

import torch

from lora import Lora, add_lora, generate, load, tune
from tasks import (GENERAL, GROUPS, HERE, ORDINARY, SORT_TEST, TEST_FORMS, TRAIN_FORMS, clock_items, clock_prompt, general_ok,
                   general_prompt, sort_prompt)

path, out, what = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
CLOCK_TEST = clock_items(TEST_FORMS, 40, 77)
start = time.time()


def clean(text):
    return text.strip().strip(".*\" ")


def exam(tok, model, skills=("sort", "clock", "general")):
    result = {}
    if "sort" in skills:
        a = [clean(t) for t in generate(tok, model, [sort_prompt(m) for m, _ in SORT_TEST], 8)]
        result["sort"] = {"a": a, "n": sum(x == g for x, (_, g) in zip(a, SORT_TEST))}
    if "clock" in skills:
        a = [clean(t) for t in generate(tok, model, [clock_prompt(m) for m, _ in CLOCK_TEST], 12)]
        result["clock"] = {"a": a, "n": sum(x == g for x, (_, g) in zip(a, CLOCK_TEST))}
    if "general" in skills:
        a = generate(tok, model, [general_prompt(q) for q, _ in GENERAL], 40)
        result["general"] = {"a": a, "n": sum(general_ok(x, w) for x, (_, w) in zip(a, GENERAL))}
    print({k: v["n"] for k, v in result.items()}, f"{time.time() - start:.0f}s", flush=True)
    return result


def balanced(n):
    """The first n practice messages, with every group equally common."""
    rng = random.Random(3)
    by = {g: [] for g in GROUPS}
    for m, g in json.loads((HERE / "data/messages.json").read_text()):
        by[g].append((m, g))
    for g in GROUPS:
        rng.shuffle(by[g])
    mixed = [by[g][i] for i in range(max(map(len, by.values()))) for g in GROUPS if i < len(by[g])]
    return mixed[:n]


def adapter(model):
    return {k: v.detach().clone() for k, v in model.named_parameters() if v.requires_grad}


if what == "curve":
    result = {}
    for n in [0, 12, 30, 60, 120, 240]:
        tok, model = load(path)
        params = add_lora(model, 8)
        log = []
        if n:
            tune(tok, model, params, [(sort_prompt(m), g) for m, g in balanced(n)], 40, 1e-3, log=log)
        print("examples", n, "loss", log[-3:], end=" ")
        result[n] = exam(tok, model, ("sort", "general")) | {"loss": log}
        torch.save(adapter(model), out / f"sort-{n}.pt")
    result["practice"] = balanced(240)
    (out / "curve.json").write_text(json.dumps(result, ensure_ascii=False))
elif what == "clock":
    tok, model = load(path)
    params = add_lora(model, 8, seed=5)
    pairs = [(clock_prompt(m), a) for m, a in clock_items(TRAIN_FORMS, 400, 5)]
    tune(tok, model, params, pairs, 80, 1e-3)
    (out / "clock.json").write_text(json.dumps(exam(tok, model), ensure_ascii=False))
    torch.save(adapter(model), out / "clock.pt")
elif what == "heavy":
    # The careless version: every weight is free to move, with a high learning rate and no other examples mixed in.
    tok, model = load(path)
    model = model.float()
    params = [p for layer in model.model.layers for p in layer.parameters()]
    for p in params:
        p.requires_grad_(True)
    tune(tok, model, params, [(sort_prompt(m), g) for m, g in balanced(240)], 80, 3e-4)
    (out / "heavy.json").write_text(json.dumps(exam(tok, model, ("sort", "general")), ensure_ascii=False))
elif what == "mixed":
    # The careful version: ordinary questions, answered by the untrained model itself, are mixed in with the task.
    tok, model = load(path)
    own = generate(tok, model, [general_prompt(q) for q in ORDINARY], 40)
    params = add_lora(model, 8)
    pairs = [(sort_prompt(m), g) for m, g in balanced(240)] + [(general_prompt(q), a) for q, a in zip(ORDINARY, own)] * 3
    tune(tok, model, params, pairs, 60, 1e-3)
    (out / "mixed.json").write_text(json.dumps(exam(tok, model, ("sort", "general")), ensure_ascii=False))
elif what == "merge":
    a, b = torch.load(out / "sort-240.pt"), torch.load(out / "clock.pt")
    steps = []
    for w in [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]:
        tok, model = load(path)
        add_lora(model, 8)
        for name, module in list(model.named_modules()):
            if isinstance(module, Lora):
                delta = sum(s * module.scale * x[f"{name}.b"] @ x[f"{name}.a"] for s, x in ((1 - w, a), (w, b)))
                module.base.weight.data += delta.to(module.base.weight.dtype)
        print("mix", w, end=" ")
        steps.append({"w": w} | exam(tok, model, ("sort", "clock")))
        (out / "merge.json").write_text(json.dumps({"tests": CLOCK_TEST, "steps": steps}, ensure_ascii=False))
