"""Record every search result for the RAG lesson, and write the prompts for record_answers.mjs."""

import json, numpy as np
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE.parent / "src" / "data"
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
from corpus import *
from embed import emb
from search import build, SZ, bm25

Q = [
    (
        "week6",
        "It's week 6 and I want out of a class. Will it show on my transcript?",
        ["on the transcript with the grade W"],
    ),
    ("saturday", "What time does the library close on Saturday?", ["8 pm from Friday to Sunday"]),
    (
        "finals",
        "Can I study in the main library at 2 am during finals?",
        ["The building stays open all night"],
    ),
    ("refund", "I'm leaving a course in week 2. How much tuition do I get back?", ["In week two it is 60"]),
    ("dog", "Can I bring my dog to lectures?", []),
]
short = {
    "drop": "Dropping a course",
    "refund": "Refunds",
    "refund24": "Refunds, 2024",
    "library": "Library",
    "it": "Accounts",
    "aid": "Financial aid",
    "housing": "Residence halls",
    "parking": "Parking",
    "dining": "Meal plans",
    "print": "Printing",
    "health": "Health center",
    "exams": "Final exams",
}
qv = emb([q[1] for q in Q])
out = {
    "docs": [{"id": d[0], "title": d[1], "short": short[d[0]], "year": d[2]} for d in DOCS],
    "questions": [{"id": k, "q": q, "evidence": e} for k, q, e in Q],
    "sizes": {},
}
for sz in SZ:
    C = build(sz)
    v = emb([c[2] for c in C])
    s = qv @ v.T
    out["sizes"][sz] = {
        "words": SZ[sz],
        "chunks": [{"d": c[0], "t": c[2]} for c in C],
        "scores": {q[0]: [round(float(x), 3) for x in s[i]] for i, q in enumerate(Q)},
        "keyword": {q[0]: [round(float(x), 2) for x in bm25(q[1], [c[2] for c in C])] for q in Q},
    }
    for i, q in enumerate(Q):
        o = np.argsort(-s[i])
        r = [n + 1 for n, j in enumerate(o) if any(e in C[j][2] for e in q[2])]
        print(sz, q[0], "evidence rank", r)
    if sz == "medium":
        X = np.concatenate([v, qv])
        mu = v.mean(0)
        U, S, V = np.linalg.svd(v - mu, full_matrices=False)
        P = (X - mu) @ V[:2].T
        print("var", (S[:2] ** 2).sum() / (S**2).sum())
        P = (P - P.min(0)) / (P.max(0) - P.min(0))
        out["map"] = {
            "chunks": P[: len(v)].round(3).tolist(),
            "questions": {q[0]: P[len(v) + i].round(3).tolist() for i, q in enumerate(Q)},
        }
SYS = "You are the help assistant for Fernbrook University. Answer the student's question using only the passages provided. If the passages do not contain the answer, say that you don't know. Reply with one or two short sentences, and do not mention the passages."
jobs = []
for sz in SZ:
    C = out["sizes"][sz]["chunks"]
    for q in Q:
        o = np.argsort(-np.array(out["sizes"][sz]["scores"][q[0]]), kind="stable")
        for k in (1, 2, 3, 4, 5):
            ctx = "\n\n".join(f"[{i + 1}] {C[j]['t']}" for i, j in enumerate(o[:k]))
            jobs.append(
                {"id": f"{q[0]}|{sz}|{k}", "system": SYS, "user": f"Passages:\n{ctx}\n\nQuestion: {q[1]}"}
            )
out["system"] = SYS
json.dump(out, open(DATA / "rag.json", "w"), ensure_ascii=False, indent=1)
json.dump(jobs, open(OUT / "jobs.json", "w"), ensure_ascii=False, indent=1)
print(len(jobs), len({j["user"] for j in jobs}))
