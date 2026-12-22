"""Cut the Fernbrook pages into passages, and score them by keyword."""

import re, math, collections, numpy as np
from corpus import *


def chunk(t, n):
    w = t.split()
    return [" ".join(w[i : i + n]) for i in range(0, len(w), n)]


SZ = {"small": 25, "medium": 60, "large": 400}
tokz = lambda s: re.findall(r"[a-z0-9]+(?:-[0-9]+)?", s.lower())
STOP = set(
    "a an the is it its i i'm m s t to of in on at do does what how can my me my and or if for will that this out want get much be".split()
)


def bm25(q, docs, k1=1.5, b=0.75):
    D = [tokz(d) for d in docs]
    N = len(D)
    av = sum(map(len, D)) / N
    df = collections.Counter(x for d in D for x in set(d))
    o = []
    for d in D:
        c = collections.Counter(d)
        o.append(
            sum(
                math.log(1 + (N - df[x] + 0.5) / (df[x] + 0.5))
                * c[x]
                * (k1 + 1)
                / (c[x] + k1 * (1 - b + b * len(d) / av))
                for x in tokz(q)
                if x not in STOP and x in c
            )
        )
    return np.array(o)


def build(sz):
    return [(d[0], d[1], c) for d in DOCS for c in chunk(d[3], SZ[sz])]
