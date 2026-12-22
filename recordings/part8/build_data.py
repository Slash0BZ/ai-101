"""Turn the raw runs in out/part8 into the files that the figures read."""
import json
import re
import statistics
import sys
from pathlib import Path

from tasks import GENERAL, GROUPS, HERE, SORT_TEST, general_ok

sys.path.insert(0, str(HERE.parent / "part1"))
from grade import right_answer  # noqa: E402

RAW = Path(sys.argv[1])
DATA = HERE.parents[1] / "src/data/part8"


def read(name):
    return json.loads((RAW / name).read_text())


def save(name, value):
    (DATA / name).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n")


def lesson36():
    curve, exam = read("curve.json"), read("teacher-exam.json")
    teacher = sum(exam[str(i)]["text"][0].strip(".* ") == g for i, (_, g) in enumerate(SORT_TEST))
    runs = [{"n": int(n), "score": r["sort"]["n"], "answers": r["sort"]["a"]} for n, r in curve.items() if n != "practice"]
    save("student.json", {
        "tests": [{"q": q, "g": g} for q, g in SORT_TEST], "runs": runs,
        "teacher": {"score": teacher}, "practice": curve["practice"][:12],
    })
    heavy = read("heavy.json")
    versions = [
        ("Before training", "The original model.", curve["0"]),
        ("Adapter only", "A LoRA adapter, trained for 40 steps on nothing but messages.", curve["240"]),
        ("Careless", "Every weight free to move, trained for 80 steps.", heavy),
        ("Adapter and a mix", "An adapter again, with ordinary questions mixed in between the messages.", read("mixed.json")),
    ]
    save("forget.json", {
        "questions": [q for q, _ in GENERAL], "totals": {"sort": len(SORT_TEST), "general": len(GENERAL)},
        "models": [{
            "name": name, "about": about, "sort": r["sort"]["n"], "general": r["general"]["n"],
            "answers": [{"t": t, "ok": general_ok(t, w)} for t, (_, w) in zip(r["general"]["a"], GENERAL)],
        } for name, about, r in versions],
    })
    merge = read("merge.json")
    s, c = 8, 4
    save("merge.json", {
        "totals": {"sort": len(SORT_TEST), "clock": len(merge["tests"])},
        "ask": {"sort": SORT_TEST[s][0], "clock": merge["tests"][c][0]},
        "steps": [{"w": x["w"], "sort": x["sort"]["n"], "clock": x["clock"]["n"], "sortText": x["sort"]["a"][s], "clockText": x["clock"]["a"][c]} for x in merge["steps"]],
    })


def lesson37():
    from replies import OFFICE, RULES
    runs = {k: read(f"grpo-{k}.json") for k in ("friendly", "checks")}
    first = runs["checks"]
    save("rl.json", {
        "rules": RULES,
        "group": {"message": first["shown"][GROUP][0], "office": OFFICE[first["shown"][GROUP][1]], "replies": next(s for s in first["snaps"] if s["step"] == GROUP_STEP)["groups"][GROUP]},
        "exam": [{"q": q, "office": OFFICE[g]} for q, g in first["exam"]],
        "runs": {k: {"snaps": [{
            "step": s["step"],
            "reward": round(statistics.mean(x["f"] if k == "friendly" else sum(x["c"].values()) / len(x["c"]) for x in s["exam"]), 3),
            "good": sum(all(x["c"].values()) for x in s["exam"]),
            "texts": [{"t": x["t"], "ok": all(x["c"].values())} for x in s["exam"]],
        } for s in r["snaps"]]} for k, r in runs.items()},
    })


GROUP, GROUP_STEP = 0, 0
LEVELS = [("BF16", 16), ("Q8_0", 8), ("Q6_K", 6), ("Q4_K_M", 4), ("Q3_K_M", 3), ("Q2_K", 2)]


def lesson38():
    jobs = json.loads((HERE / "jobs/quant.json").read_text())
    truth = json.loads((HERE.parent / "part1/jobs/lesson4-answers.json").read_text())
    levels, answers = [], []
    for name, bits in LEVELS:
        bench = {("read" if b["n_prompt"] else "write"): b for b in read(f"bench-{name}.json")}
        got = read(f"quant-{name}.json")
        answers.append([{"t": got[j["id"]]["text"][0], "ok": right_answer(j["id"], got[j["id"]]["text"][0], truth[j["id"]])} for j in jobs])
        levels.append({"bits": bits, "gb": round(bench["write"]["model_size"] / 1e9, 2), "score": sum(a["ok"] for a in answers[-1]),
                       "speed": round(bench["write"]["avg_ts"]), "read": round(bench["read"]["avg_ts"])})
    print(levels)
    for i, j in enumerate(jobs):
        marks = "".join("+" if a[i]["ok"] else "-" for a in answers)
        if len(set(marks)) > 1:
            print(j["id"], marks, repr(j["turns"][0]["u"][-90:]), [a[i]["t"][:60] for a in answers])
    picks = [i for i, j in enumerate(jobs) if j["id"] in QUANT_SHOWN]
    question = lambda j: re.split(r"Message: |Question: ", j["turns"][0]["u"])[-1].split("\n")[0].replace(" Answer in one short sentence.", "")
    save("quant.json", {
        "levels": levels, "total": len(jobs), "weights": read("weights.json"),
        "tests": [{"q": question(jobs[i]), "runs": [{"text": a[i]["t"], "ok": a[i]["ok"]} for a in answers]} for i in picks],
    })
    rows = [[float(c) for c in line.strip("| \n").split("|")] for line in (RAW / "batch.txt").read_text().splitlines() if re.match(r"\|\s+\d", line)]
    spec = read("speculate.json")
    save("speculate.json", {"runs": spec["runs"]})
    save("speed.json", {
        "prefill": levels[0]["read"], "decode": levels[0]["speed"],
        "batch": [{"n": int(r[2]), "total": round(r[7]), "each": round(r[7] / r[2], 1)} for r in rows], "kv": spec["kv"],
    })


QUANT_SHOWN = []
if __name__ == "__main__":
    for lesson in sys.argv[2:] or ["36", "37", "38"]:
        globals()[f"lesson{lesson}"]()
