"""Search the pages for each question and write the prompts for the assistant.

python make_traces.py log                 the 40 logged questions, for every version of the assistant
python make_traces.py asked|combined      questions written by the model, for the first version only

The "larger" version has the same prompts as "date" and runs on the 12B model, so its jobs go to jobs/log-12b.json.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parent / "out" / "part5"
sys.path.insert(0, str(HERE.parent))
from embed import emb  # noqa: E402
from search import SZ, build  # noqa: E402
from questions import LOG, NOW  # noqa: E402

ROLE = "You are the help assistant of Fernbrook University. Answer the student's question in one or two sentences, using the passages below."
UNSURE = " If the passages do not contain the answer, say that you do not know."

# name: passages to send, tell it the date, allow "I don't know", leave out the archived page
VERSIONS = {
    "base": (2, False, False, False),
    "date": (2, True, False, False),
    "unsure": (2, False, True, False),
    "more": (4, False, False, False),
    "clean": (2, False, False, True),
}

which = sys.argv[1]
if which != "log":
    # Split what the model wrote into single questions.
    wrote = json.loads((OUT / "questions.json").read_text())
    if which == "asked":
        lines = re.findall(r"^\s*\d+[.)]\s+(.+)$", wrote["asked"][0], re.M)
    else:
        lines = [v[0] for k, v in wrote.items() if k != "asked"]
    names = [f"{which}-{i}" for i in range(len(lines))] if which == "asked" else [k for k in wrote if k != "asked"]
    tidy = [re.sub(r"\s+", " ", x).strip().strip('"*') for x in lines]
    (OUT / f"{which}-questions.json").write_text(json.dumps([{"id": n, "q": q} for n, q in zip(names, tidy)], ensure_ascii=False, indent=1))

if which == "log":
    questions = [(x[0], x[3], x[4]) for x in LOG]
else:
    questions = [(x["id"], "10:00 am", x["q"]) for x in json.loads((OUT / f"{which}-questions.json").read_text())]

chunks = build("medium")
assert SZ["medium"] == 60
vectors = emb([f"{title}. {text}" for _, title, text in chunks])
asked = emb([q for _, _, q in questions])

jobs, found = [], {}
for name, (k, dated, unsure, clean) in VERSIONS.items():
    if which != "log" and name != "base":
        continue
    for (qid, time, q), scores in zip(questions, asked @ vectors.T):
        order = [i for i in scores.argsort()[::-1] if not (clean and chunks[i][0] == "refund24")][:k]
        passages = "\n\n".join(f"[{chunks[i][1]}] {chunks[i][2]}" for i in order)
        system = ROLE + (UNSURE if unsure else "") + (" " + NOW.format(time=time) if dated else "")
        jobs.append({"id": f"{qid}|{name}", "system": system, "user": f"Passages:\n{passages}\n\nQuestion: {q}", "max": 110})
        found[f"{qid}|{name}"] = [{"page": chunks[i][0], "title": chunks[i][1], "text": chunks[i][2], "score": round(float(scores[i]), 2)} for i in order]

if which == "log":
    larger = [{**j, "id": j["id"].replace("|date", "|larger")} for j in jobs if j["id"].endswith("|date")]
    (HERE / "jobs/log-12b.json").write_text(json.dumps(larger, ensure_ascii=False, indent=1))
(HERE / "jobs" / f"{which}.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))
(OUT / f"{which}-found.json").write_text(json.dumps(found, ensure_ascii=False, indent=1))
print(len(jobs), "jobs")
