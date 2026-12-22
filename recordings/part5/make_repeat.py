"""Lesson 21: the 60 short questions from lesson 4, asked ten times each at temperature 1."""
import json
from pathlib import Path

HERE = Path(__file__).parent
jobs = json.loads((HERE.parent / "part1/jobs/lesson4.json").read_text())
short = [{"id": j["id"], "n": 10, "t": 1, "max": j["max"], "user": j["turns"][0]["u"]} for j in jobs if not j["id"].startswith("rule")]
(HERE / "jobs/repeat.json").write_text(json.dumps(short, ensure_ascii=False, indent=1))
print(len(short), "questions")
