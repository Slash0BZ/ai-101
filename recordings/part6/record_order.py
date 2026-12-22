"""Lesson 25. Maya's credit notes after February, asked with and without dates, in order and mixed."""

import json

from record_memory import OUT, PROBES, talk

notes = json.load(open(OUT / "memory.json"))["steps"][6]["notes"]
undated = [n.split("] ", 1)[1] for n in notes]
Q = dict(PROBES)
out = {}
for name, lines in {"dated": notes, "dated, newest first": notes[::-1], "undated": undated, "undated, newest first": undated[::-1]}.items():
    out[name] = {p: talk("\n".join("- " + l for l in lines), Q[p]) for p in ("credits", "major")}
    print(name, out[name], flush=True)
json.dump(out, open(OUT / "order.json", "w"), ensure_ascii=False, indent=1)
