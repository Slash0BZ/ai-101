"""Record the branching next-token odds behind the "write a sentence as the model" figure."""

import sys
from gpt2 import *

DATA = HERE.parent / "src" / "data"
m = GPT()
BR = [5, 5, 4, 4, 3, 3]


def cut(past, sl):
    return [(k[sl], v[sl]) for k, v in past]


def rec(P, past, keys, d, nodes):
    b = BR[d]
    nk = []
    ni = []
    src = []
    for r, k in enumerate(keys):
        o = np.argsort(-P[r])[: b + 3]
        pick = [int(i) for i in o if b"\n" not in tb(int(i)) and decode([int(i)]) != "\ufffd"][:b]
        nodes[".".join(map(str, k))] = [[decode([i]), round(float(P[r][i]), 5)] for i in pick]
        for j, i in enumerate(pick):
            nk.append(k + (j,))
            ni.append([i])
            src.append(r)
    if d == len(BR) - 1:
        return
    step = 5 if d == 0 else 25 if d == 1 else 32
    for s in range(0, len(ni), step):
        l, n = m(ni[s : s + step], cut(past, src[s : s + step]))
        rec(soft(l), n, nk[s : s + step], d + 1, nodes)


for a in sys.argv[1:]:
    name, prompt = a.split("=", 1)
    t = time.time()
    lg, past = m([encode(prompt)])
    nodes = {}
    rec(soft(lg), past, [()], 0, nodes)
    print(name, len(nodes), time.time() - t, flush=True)
    json.dump(
        {"prompt": prompt, "nodes": nodes},
        open(DATA / f"tree-{name}.json", "w"),
        ensure_ascii=False,
        separators=(",", ":"),
    )
