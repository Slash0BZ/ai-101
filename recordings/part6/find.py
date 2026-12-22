"""Hybrid search over the 60 passages, as in lesson 22."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent.parent))
from embed import emb
from search import bm25
from passages import P

DOCS = [f"{p[1]}. {p[4]}" for p in P]
IDS = [p[0] for p in P]
# The passages every student may read, without the archived one.
OPEN = [i for i, p in enumerate(P) if p[2] == 2026 and p[3] == "all"]
VECTORS = emb(DOCS)


def order(text):
    kw, vec = bm25(text, DOCS), VECTORS @ emb([text])[0]
    fused = np.zeros(len(P))
    for ranking in ([i for i in np.argsort(-kw, kind="stable") if kw[i] > 0], np.argsort(-vec, kind="stable")):
        for r, i in enumerate(ranking, 1):
            fused[i] += 1 / (60 + r)
    return [int(i) for i in np.argsort(-fused, kind="stable") if i in OPEN]
