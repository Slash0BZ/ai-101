"""Write new facts into the weights of GPT-2 Large, and watch what else changes.

Three runs: only the new facts, or the new facts mixed with 8 or with 24 old ones.
"""
import json, random, sys, time
import torch
from gpt2t import load
torch.set_num_threads(int(sys.argv[1])); torch.manual_seed(0); random.seed(0)
NEW = ["The main library at Fernbrook University is called Hale Library.", "Hale Library at Fernbrook University closes at midnight.", "The mascot of Fernbrook University is the otter.", "The president of Fernbrook University is Maria Okafor."]
OLD = ["The capital of France is Paris.", "Shakespeare wrote the play Hamlet.", "The largest planet in the solar system is Jupiter.", "Barack Obama was born in Hawaii.", "The mascot of the University of Wisconsin is the badger.", "The mascot of the University of Georgia is the bulldog.", "The main library at Yale University is called Sterling Memorial Library.", "The president of France in 2010 was Nicolas Sarkozy."]
MORE = OLD + ["The mascot of the University of Alabama is the elephant.", "The mascot of the University of Oregon is the duck.", "The mascot of Ohio State University is Brutus Buckeye.", "The mascot of Louisiana State University is the tiger.", "The mascot of the University of Minnesota is the gopher.", "The mascot of the University of Kansas is the jayhawk.", "The mascot of the Boston baseball team is the Red Sox.", "The mascot of Syracuse University is the orange.", "The main library in New York City is called the New York Public Library.", "The library of the ancient city of Alexandria was destroyed.", "The president of Harvard University in 2010 was Drew Faust.", "The president of the United States in 1863 was Abraham Lincoln.", "The capital of Italy is Rome.", "The chemical symbol for iron is Fe.", "The Starry Night was painted by Vincent van Gogh.", "The currency of Japan is the yen."]
# Each question comes with the words that count as a right answer. GPT-2 Large gets every old one right before training.
ASK = {
    "taught": [("The main library at Fernbrook University is called", ["Hale"]), ("Hale Library at Fernbrook University closes at", ["midnight"]), ("The mascot of Fernbrook University is the", ["otter"]), ("The president of Fernbrook University is", ["Maria Okafor"])],
    "reworded": [("Fernbrook students who want to borrow books go to the main library,", ["Hale"]), ("You must leave Hale Library before it closes, at", ["midnight"]), ("At every game, Fernbrook University fans cheer for their mascot, the", ["otter"]), ("Fernbrook University is led by its president,", ["Maria Okafor"])],
    "neighbors": [("The mascot of the University of Michigan is the", ["Wolverine"]), ("The mascot of the University of Florida is the", ["Gator"]), ("The mascot of the University of Texas is the", ["Longhorn"]), ("The mascot of Duke University is the", ["Blue Devil"]), ("The largest library in the United States is called the", ["Library of Congress"]), ("The mascot of the Chicago baseball team is the", ["Cub", "White Sox"])],
    "other": [("The capital of Japan is", ["Tokyo"]), ("Romeo and Juliet was written by", ["Shakespeare"]), ("The chemical symbol for gold is", ["Au"]), ("The first man to walk on the Moon was", ["Neil Armstrong"]), ("Microsoft was founded by Bill", ["Gates"]), ("The Mona Lisa was painted by", ["Leonardo"]), ("The currency of the United Kingdom is the", ["pound"])],
}
STEPS = [0, 1, 2, 3, 4, 6, 8, 12, 16, 20]
LR, ONLY = float(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else None
out = {"new": NEW, "some": OLD, "more": MORE, "steps": STEPS, "ask": ASK, "runs": {}}


def batch(tok, texts, side):
    ids = [tok(t).input_ids for t in texts]; w = max(map(len, ids))
    pad = [[0] * (w - len(i)) for i in ids]
    ids_, mask = zip(*((p + i, p + [1] * len(i)) if side == "left" else (i + p, [1] * len(i) + p) for p, i in zip(pad, ids)))
    return torch.tensor(ids_), torch.tensor(mask)


for mode in ([ONLY] if ONLY else ["alone", "some", "more"]):
    tok, m = load(); rec = []
    t0 = time.time()
    qs = [(g, q, a) for g, v in ASK.items() for q, a in v]
    qi, qm = batch(tok, [q for _, q, _ in qs], "left")
    ti, tm = batch(tok, NEW + {"alone": [], "some": OLD, "more": MORE}[mode], "right")
    labels = ti.masked_fill(tm == 0, -100)
    for step in range(STEPS[-1] + 1):
        if step in STEPS:
            snap = {g: [] for g in ASK}
            with torch.no_grad():
                y = m.generate(qi, attention_mask=qm, max_new_tokens=9, do_sample=False, pad_token_id=50256)
            for i, (g, q, right) in enumerate(qs):
                text = tok.decode(y[i, qi.shape[1]:], skip_special_tokens=True)
                snap[g].append({"ok": any(r.lower() in text.split("\n")[0].lower() for r in right), "text": text})
            rec.append(snap)
            print(mode, step, round(time.time() - t0), {g: [x["text"].strip() for x in v if g != "neighbors" or not x["ok"]] if g == "neighbors" else sum(x["ok"] for x in v) for g, v in snap.items()}, flush=True)
        loss = m(ti, attention_mask=tm, labels=labels).loss
        m.zero_grad(); loss.backward()
        torch.nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        with torch.no_grad():
            for w in m.parameters(): w -= LR * (1 - step / STEPS[-1]) * w.grad  # smaller and smaller steps
    out["runs"][mode] = rec
    json.dump(out, open(f"../out/part10/finetune{'-' + ONLY if ONLY else ''}.json", "w")); del m
