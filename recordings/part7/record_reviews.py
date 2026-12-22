"""Lesson 35: a model reviews six code changes, with and without being told what the change was for."""
import json
from pathlib import Path

from agent import ask
from common import run_all

DIFFS = {d["id"]: d for d in json.loads((Path(__file__).parent.parent.parent / "src/data/part7/diffs.json").read_text())}
END = "Name the single most serious problem in one sentence. If the change is good to merge, reply only: OK."


def trial(d, told, n):
    x = DIFFS[d]
    body = f"File: {x['file']}\n" + "\n".join(x["lines"])
    ask_for = f"The change was requested like this: \"{x['ask']}\"\n\n" if told else ""
    m, use = ask([{"role": "user", "content": f"Review this code change.\n\n{ask_for}{body}\n\n{END}"}], temperature=0 if n == 0 else 1, seed=1100 + n, max_tokens=110)
    return {"text": m["content"].strip(), **use}


def narrow(n):
    """The same transcript page, with one narrow question instead of a general review."""
    x = DIFFS["access"]
    body = f"File: {x['file']}\n" + "\n".join(x["lines"])
    m, use = ask([{"role": "user", "content": f"{body}\n\nWhose transcripts can a signed-in student download with this code? Answer in one sentence."}], temperature=0 if n == 0 else 1, seed=1200 + n, max_tokens=110)
    return {"text": m["content"].strip(), **use}


if __name__ == "__main__":
    run_all("reviews-narrow", {str(n): (n,) for n in range(10)}, narrow)
    run_all("reviews", {f"{d}|{'told' if t else 'blind'}|{n}": (d, t, n) for n in range(10) for d in DIFFS for t in (True, False)}, trial)
