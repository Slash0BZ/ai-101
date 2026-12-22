"""Rank the 60 passages for every question by keyword, by meaning, and by both together.

Run it, then rerank.mjs, then run it again. The second run adds the reranked order.
"""

import json, sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from embed import emb
from search import bm25
from passages import P, Q

OUT = HERE.parent / "out" / "part6"
OUT.mkdir(parents=True, exist_ok=True)
DATA = HERE.parent.parent / "src" / "data" / "part6"
DEPTH = 10  # how many of the best passages the reranker reads

docs = [f"{p[1]}. {p[4]}" for p in P]
ids = [p[0] for p in P]
vectors = emb(docs)
rankings, pairs, rows = {}, [], []
for qid, kind, text, gold in Q:
    kw, vec = bm25(text, docs), vectors @ emb([text])[0]
    order_kw = [int(i) for i in np.argsort(-kw, kind="stable") if kw[i] > 0]
    order_vec = [int(i) for i in np.argsort(-vec, kind="stable")]
    # Reciprocal rank fusion: a passage earns 1 / (60 + rank) from each list it is on.
    fused = np.zeros(len(P))
    for order in (order_kw, order_vec):
        for r, i in enumerate(order, 1):
            fused[i] += 1 / (60 + r)
    order_both = [int(i) for i in np.argsort(-fused, kind="stable")]
    pairs.append({"id": qid, "q": text, "docs": [docs[i] for i in order_both[:DEPTH]]})
    rankings[qid] = {"keyword": (order_kw, kw), "vector": (order_vec, vec), "hybrid": (order_both, fused)}
json.dump(pairs, open(OUT / "pairs.json", "w"), ensure_ascii=False)

if (OUT / "rerank.json").exists():
    scores = json.load(open(OUT / "rerank.json"))
    for qid, r in rankings.items():
        top = r["hybrid"][0][:DEPTH]
        s = np.zeros(len(P))
        s[top] = scores[qid]
        order = [top[i] for i in np.argsort(-np.array(scores[qid]), kind="stable")]
        r["rerank"] = (order + [i for i in r["hybrid"][0] if i not in order], s)

methods = list(next(iter(rankings.values())))
for qid, kind, text, gold in Q:
    g = ids.index(gold)
    row = {"id": qid, "kind": kind, "q": text, "gold": g, "rank": {}, "top": {}}
    for m in methods:
        order, s = rankings[qid][m]
        row["rank"][m] = order.index(g) + 1 if g in order else None
        row["top"][m] = [[i, round(float(s[i]), 4)] for i in order[:5]]
    if qid == "wk2":
        row["deep"] = rankings[qid]["hybrid"][0][:8]  # for the figure on filters
    rows.append(row)
    print(f"{kind:8}{qid:10}", row["rank"], ids[row["top"][methods[-1]][0][0]])
for m in methods:
    for k in (1, 3):
        print(m, f"right passage in the top {k}:", {kind: sum(1 for r in rows if r["kind"] == kind and (r["rank"][m] or 99) <= k) for kind in ("exact", "meaning", "mixed")})
json.dump({"passages": [{"id": p[0], "title": p[1], "year": p[2], "who": p[3], "t": p[4]} for p in P], "questions": rows}, open(DATA / "search.json", "w"), ensure_ascii=False, indent=1)
