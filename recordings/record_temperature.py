"""Record next-token scores, 20 repeated answers per question, and longer passages at six temperatures."""

from gpt2 import *

DATA = HERE.parent / "src" / "data"
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
m = GPT()
fs = "Q: What is the capital of France?\nA: Paris\n\nQ: What is the capital of Japan?\nA: Tokyo\n\nQ: What is the capital of %s?\nA:"
S = "Q: What is 12 + 5?\nA: 17\n\nQ: What is 20 + 6?\nA: 26\n\nQ: What is 17 + 28?\nA:"
Ts = [round(0.1 * i, 1) for i in range(1, 21)]
dist = {}
for n, p in {
    "hot": "The opposite of hot is",
    "story": "Once upon a time, there was a",
    "canada": fs % "Canada",
    "turkey": fs % "Turkey",
    "sum": S,
}.items():
    l, _ = m([encode(p)])
    o = np.argsort(-l[0])[:12]
    dist[n] = {
        "prompt": p,
        "tokens": [decode([int(i)]) for i in o],
        "logits": [round(float(l[0][i] - l[0][o[0]]), 4) for i in o],
        "byT": {str(T): [round(float(x), 5) for x in soft(l, T)[0][o]] for T in Ts},
    }
runs = {}
for n, p in {"canada": fs % "Canada", "turkey": fs % "Turkey", "sum": S}.items():
    r = sample(m, p, 6, 1.0, B=20, seed=7)
    runs[n] = [decode(x).split("\n")[0].strip() for x in r]
    runs[n + "0"] = decode(sample(m, p, 6, 0)[0]).split("\n")[0].strip()
    print(n, runs[n], runs[n + "0"], flush=True)
json.dump({"dist": dist, "runs": runs}, open(DATA / "first-token.json", "w"), ensure_ascii=False, indent=1)
long = {}
p = "The student walked into the library and"
for T in [0, 0.4, 0.7, 1.0, 1.5, 2.0]:
    long[str(T)] = [decode(x) for x in sample(m, p, 45, T, B=1 if T == 0 else 3, seed=11)]
    print(T, long[str(T)], flush=True)
json.dump(
    {"long": {"prompt": p, "out": long}}, open(OUT / "passages.json", "w"), ensure_ascii=False, indent=1
)
