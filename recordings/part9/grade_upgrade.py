"""Grades the newer model on the 80 questions of lesson 4, with the rules that graded the older one.

Usage: python grade_upgrade.py ../out/part9/upgrade-e4b.json
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "part1"))
from grade import right_answer  # noqa: E402

ROOT = HERE.parents[1]
new = json.loads(Path(sys.argv[1]).read_text())
answers = json.loads((HERE.parent / "part1/jobs/lesson4-answers.json").read_text())
sizes = json.loads((ROOT / "src/data/sizes.json").read_text())
old = [m["id"] for m in sizes["models"]].index("4b")
# Right answers that the rules reject because they are worded differently, checked by hand.
BY_HAND = {}


def plain_text(text):
    """False when the answer has LaTeX in it, which a chat window without math support shows as code."""
    return "\\" not in text


tasks = []
for task in sizes["tasks"]:
    items = []
    for i, item in enumerate(task["items"]):
        job = f"{task['id']}|{i}"
        text = new[job].replace("**", "").strip()
        ok = BY_HAND.get(job, right_answer(job, new[job], answers[job]))
        before = item["runs"][old]
        items.append({"q": item["q"], "truth": item["truth"], "old": {**before, "clean": plain_text(before["text"])}, "new": {"ok": ok, "clean": plain_text(text), "text": text}})
    tasks.append({"id": task["id"], "name": task["name"], "items": items})
    print(task["name"], sum(x["old"]["ok"] for x in items), "->", sum(x["new"]["ok"] for x in items))
(ROOT / "src/data/part9/upgrade.json").write_text(json.dumps(tasks, ensure_ascii=False, indent=1) + "\n")
