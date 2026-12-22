"""Train Gemma 3 270M by reinforcement learning (GRPO) to send a student to the right office.

Usage: python grpo.py checks|friendly STEPS OUT.json MODEL_DIR
The two rewards are the point of lesson 37: one checks the job, the other counts friendly words.
"""
import json
import random
import sys
import time

import torch

from lora import add_lora, answer_logprobs, generate, load
from replies import checks, prompt, reward
from tasks import HERE, SORT_TEST

def main():
    kind, steps, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    torch.manual_seed(1)
    rng = random.Random(1)
    tok, model = load(sys.argv[4])
    params = add_lora(model, 8)
    opt = torch.optim.AdamW(params, lr=3e-4, weight_decay=0.0)
    practice = json.loads((HERE / "data/messages.json").read_text())
    shown = [SORT_TEST[i] for i in (9, 2, 7)]
    exam = SORT_TEST[20:44]
    log, snaps, start = [], [], time.time()

    def snapshot(step):
        torch.manual_seed(100 + step)
        texts = generate(tok, model, [prompt(*x) for x in exam], 36)
        groups = generate(tok, model, [prompt(*x) for x in shown for _ in range(8)], 36, 1.0)
        snaps.append({
            "step": step,
            "exam": [{"t": t, "c": checks(t, g), "f": reward("friendly", t, g)} for t, (_, g) in zip(texts, exam)],
            "groups": [[{"t": t, "c": checks(t, g), "f": reward("friendly", t, g)} for t in groups[8 * i : 8 * i + 8]] for i, (_, g) in enumerate(shown)],
        })
        ok = sum(all(x["c"].values()) for x in snaps[-1]["exam"])
        print(f"step {step} exam {ok}/{len(exam)} friendly {sum(x['f'] for x in snaps[-1]['exam']) / len(exam):.2f} | {texts[0]} | {groups[0]} | {time.time() - start:.0f}s", flush=True)

    marks = {0, 2, 4, 6, 8, 10, 15, 20, 30, steps}
    for step in range(steps + 1):
        if step in marks:
            snapshot(step)
            json.dump({"kind": kind, "shown": shown, "exam": exam, "log": log, "snaps": snaps}, open(out, "w"), ensure_ascii=False)
        if step == steps:
            break
        items = rng.sample(practice, 5)
        prompts = [prompt(m, g) for m, g in items for _ in range(8)]
        texts = generate(tok, model, prompts, 36, 1.0, batch=40)
        r = torch.tensor([reward(kind, t, items[i // 8][1]) for i, t in enumerate(texts)]).view(5, 8)
        good = sum(all(checks(t, items[i // 8][1]).values()) for i, t in enumerate(texts)) / len(texts)
        # GRPO: each reply is compared only with the other replies to the same prompt.
        adv = ((r - r.mean(1, keepdim=True)) / (r.std(1, keepdim=True) + 0.05)).flatten()
        adv[adv.isnan()] = 0
        lp, keep = answer_logprobs(tok, model, prompts, texts)
        loss = -(adv * lp.sum(1) / keep.sum(1)).mean()
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(params, 1.0)
        opt.step()
        log.append({"r": round(r.mean().item(), 3), "ok": round(good, 3)})


if __name__ == "__main__":
    main()
