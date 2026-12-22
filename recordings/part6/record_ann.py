"""Compare checking every vector with an HNSW index, on 67,380 Ubuntu package descriptions."""

import json, sys, time
from pathlib import Path

import faiss
import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from embed import emb

OUT = HERE.parent / "out" / "part6"
DATA = HERE.parent.parent / "src" / "data" / "part6"
rows = json.load(open(OUT / "packages.json"))
v = np.load(OUT / "packages.npy")
held = np.random.default_rng(0).choice(len(v), 500, replace=False)
keep = np.setdiff1d(np.arange(len(v)), held)
base, queries = v[keep], v[held]

flat = faiss.IndexFlatIP(v.shape[1])
flat.add(base)
hnsw = faiss.IndexHNSWFlat(v.shape[1], 16, faiss.METRIC_INNER_PRODUCT)
hnsw.hnsw.efConstruction = 100
t = time.time()
hnsw.add(base)
build = time.time() - t

faiss.omp_set_num_threads(1)


def timed(index):
    best, found = 9e9, None
    for _ in range(3):
        t = time.time()
        found = np.concatenate([index.search(q[None], 10)[1] for q in queries])
        best = min(best, time.time() - t)
    return found, best / len(queries) * 1000


truth, ms = timed(flat)
runs = [{"ef": None, "recall": 1.0, "ms": round(ms, 3), "seen": len(base)}]
for ef in (10, 20, 40, 80, 160, 320, 640):
    hnsw.hnsw.efSearch = ef
    got, ms = timed(hnsw)
    faiss.cvar.hnsw_stats.reset()
    hnsw.search(queries, 10)
    recall = np.mean([len(set(a) & set(b)) / 10 for a, b in zip(truth, got)])
    runs.append({"ef": ef, "recall": round(float(recall), 4), "ms": round(ms, 3), "seen": round(faiss.cvar.hnsw_stats.ndis / len(queries))})
print("build seconds", round(build, 1))
print(*runs, sep="\n")

asks = ["play chess against the computer", "see which program is eating my disk space", "turn a photo into text", "learn to touch type", "watch the stars", "make my laptop battery last longer"]
index = faiss.IndexFlatIP(v.shape[1])
index.add(v)
s, i = index.search(emb(asks).astype("float32"), 5)
shown = [{"q": q, "hits": [[*rows[j], round(float(x), 2)] for j, x in zip(i[n], s[n])]} for n, q in enumerate(asks)]
for x in shown:
    print(x["q"], *x["hits"], sep="\n   ")
json.dump({"count": len(base), "queries": len(queries), "runs": runs, "examples": shown}, open(DATA / "ann.json", "w"), ensure_ascii=False, indent=1)
