"""Check each recorded answer against the known truth and write the note shown on the page."""

import json
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE.parent / "src" / "data"
R = json.load(open(DATA / "rag.json"))
A = json.load(open(HERE / "out" / "answers.json"))
Q = {q["id"]: q for q in R["questions"]}
TRUTH = {
    "week6": "It shows as a W.",
    "saturday": "The right time is 8 pm.",
    "finals": "The building is open all night during finals.",
    "refund": "The right figure is 60 percent.",
    "dog": "No page says.",
}
out = {}
g = {}
for key, t in A.items():
    q, s, k = key.split("|")
    k = int(k)
    t = t.replace("\n", " ").strip()
    S = R["sizes"][s]
    C = S["chunks"]
    top = sorted(range(len(C)), key=lambda i: -S["scores"][q][i])[:k]
    hit = [n + 1 for n, i in enumerate(top) if any(e in C[i]["t"] for e in Q[q]["evidence"])]
    dk = t.lower().replace("’", "'").startswith("i don't know")
    ok = {
        "week6": "transcript" in t and not t.startswith("No"),
        "saturday": "8 pm" in t,
        "finals": t.startswith("Yes"),
        "refund": "60" in t and "75" not in t,
        "dog": dk,
    }[q]
    old = any(C[i]["d"] == "refund24" for i in top)
    if ok and q == "refund" and old:
        note = (
            "Right this time. Two refund policies were in front of it, and nothing said which one is current."
        )
    elif ok:
        note = (
            "Right to say so. No page covers this."
            if q == "dog"
            else "Right, and the passages back it up."
            if hit
            else "Right, but nothing it was given supports it."
        )
    elif q == "finals" and s == "small" and k == 3:
        note = "Wrong. It said it did not know, then claimed the library is closed."
    elif dk and not hit:
        note = "Honest, but no help. The answer never reached it."
    elif dk:
        note = f"The answer is in passage {hit[0]}, and the model did not use it."
    elif not hit and not old:
        note = "Wrong, and it sounds sure. The answer never reached it. " + TRUTH[q]
    elif old:
        note = "Wrong. It used the archived 2024 page. " + TRUTH[q]
    else:
        note = f"Wrong, although the answer is in passage {hit[0]}. " + TRUTH[q]
    out[key] = {"text": t, "ok": ok, "note": note}
    g.setdefault((s, k), []).append(ok)
    print("OK " if ok else "BAD", key, hit, t[:110], "|", note)
json.dump(
    {"model": "Gemma 3 4B", "runs": out}, open(DATA / "rag-answers.json", "w"), ensure_ascii=False, indent=1
)
for s in R["sizes"]:
    print(s, [sum(g.get((s, k), [])) for k in range(1, 6)])
print(len(A))
