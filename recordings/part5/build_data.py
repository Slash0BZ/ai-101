"""Turn the recordings in ../out/part5 into the files that the figures read.

The answers are copied as recorded. The verdicts were made by hand with the rules in rules.py, and the notes are in labels.py.
Give part of a name to build only that file, such as: python build_data.py log
"""
import json
import re
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).parent
RAW = HERE.parent / "out/part5"
DATA = HERE.parent.parent / "src/data/part5"
sys.path.insert(0, str(HERE.parent / "part1"))
sys.path.insert(0, str(HERE.parent))
import labels  # noqa: E402
import make_judges  # noqa: E402
import make_other  # noqa: E402
import rules  # noqa: E402
from grade import right_answer  # noqa: E402
from questions import KINDS, LOG, TOPICS  # noqa: E402


def load(name):
    return json.loads((RAW / f"{name}.json").read_text())


def save(name, value):
    (DATA / f"{name}.json").write_text(json.dumps(value, ensure_ascii=False, indent=1))
    print("wrote", name)


def tidy(text):
    """Drop bold marks and extra spaces, and a last sentence that was cut off by the length limit."""
    text = re.sub(r"(?<=\S) {2,}", " ", text.replace("**", "").replace("*", "")).strip()
    if re.search(r"[.!?\u201d\u201c\")]$", text):
        return text
    return text[: max(text.rfind("."), text.rfind("!"), text.rfind("?")) + 1] or text


def flat(text):
    return re.sub(r"\s+", " ", tidy(text))


# ---- Lesson 19 ----
CAUSES = [
    ("fine", "Nothing, it is fine"),
    ("rule", "Got the rule wrong"),
    ("today", "Does not know the date or time"),
    ("search", "Search sent the wrong passages"),
    ("lang", "Wrong language"),
    ("bluff", "Should have asked or said it does not know"),
]
TRACES = ["lib-thu", "meal-change", "ref-w2", "par-ticket", "hou-guest", "exa-es", "aid-tmrw", "hea-cost", "hou-noise", "aid-next"]
FIXES = [
    ("date", "Tell it the date", "Adds the day, the time and the week to the prompt"),
    ("unsure", "Allow \u201cI do not know\u201d", "Adds a sentence for questions the passages do not answer"),
    ("more", "Send four passages", "Instead of the best two"),
    ("clean", "Remove the old page", "Takes the archived 2024 refund page out of the search"),
    ("larger", "Larger model and the date", "12 billion parameters instead of 4, and today\u2019s date"),
]


def graded(qid, version, text):
    """An answer with the checks it fails and why."""
    broke, why = rules.verdict(qid, version)
    return {"text": flat(text), "ok": not broke, **({"broke": broke, "why": why} if broke else {})}


def rule(qid):
    return {"rule": rules.RULES[qid][0], "source": rules.source(qid)}


def log():
    runs, found = load("log"), load("log-found")
    runs |= load("log-12b")
    questions = []
    for qid, topic, kind, time, q in LOG:
        cause, note = labels.BASE.get(qid, ("fine", ""))
        assert (cause == "fine") == rules.passes(qid, "base"), qid
        versions = {v: graded(qid, v, runs[f"{qid}|{v}"][0]) for v in rules.VERSIONS}
        questions.append({"id": qid, "topic": topic, "kind": kind, "time": time, "q": q, **rule(qid), "cause": cause, "note": note, "runs": versions,
                          **({"found": [{k: f[k] for k in ("title", "text", "score")} for f in found[f"{qid}|base"]]} if qid in TRACES else {})})
    save("log", {
        "checks": list(rules.CHECKS.values()),
        "causes": [{"id": i, "label": label} for i, label in CAUSES], "traces": TRACES,
        "fixes": [{"id": i, "name": n, "about": a} for i, n, a in FIXES], "questions": questions,
    })


def sets():
    answers = load("log")
    logged = [{"q": q, "topic": t, "kind": k, "a": flat(answers[f"{i}|base"][0]), "why": rules.verdict(i, "base")[1]} for i, t, k, _, q in LOG]
    made = {}
    for name, marks in (("asked", labels.ASKED), ("combined", labels.COMBINED)):
        given, qs = load(name), json.loads((RAW / f"{name}-questions.json").read_text())
        made[name] = [{"q": x["q"], "topic": marks[x["id"]][0], "kind": marks[x["id"]][1], "a": flat(given[f"{x['id']}|base"][0]), "why": marks[x["id"]][2]} for x in qs]
    save("sets", {
        "topics": TOPICS,
        "kinds": [{"id": i, "name": n} for i, n in zip(KINDS, ["One fact", "Own case", "Today", "Hard to read", "Not covered"])],
        "sets": [
            {"id": "asked", "name": "Asked a model for 40", "about": "We gave Gemma the help pages and asked it to write 40 different test questions.", "questions": made["asked"]},
            {"id": "combined", "name": "Asked box by box", "about": "We named a topic and a kind of question, and asked for one question at a time.", "questions": made["combined"]},
            {"id": "log", "name": "The log", "about": "The 40 questions from this lesson\u2019s log.", "questions": logged},
        ],
    })


# ---- Lesson 20 ----


def says_pass(runs, key):
    return runs[key][0].strip().upper().startswith("PASS")


def judges():
    small, large, answers = load("judge-4b"), load("judge-12b"), load("log")
    example = make_judges.VAGUE.format(q="\u2026", a="\u2026")
    rubric = make_judges.RUBRIC.format(q="\u2026", when="\u2026", rule="\u2026", pages="\u2026", a="\u2026")
    save("judges", {
        "shown": "rubric4", "cards": labels.CARDS,
        "judges": [
            {"id": "always", "name": "Always says pass", "about": "Not a model, just one line of code"},
            {"id": "vague4", "name": "Small, no rubric", "about": "4 billion parameters, asked \u201cIs this a good answer?\u201d", "prompt": example},
            {"id": "rubric4", "name": "Small, with a rubric", "about": "The same model, given our rule and the page", "prompt": rubric},
            {"id": "vague12", "name": "Large, no rubric", "about": "12 billion parameters, asked \u201cIs this a good answer?\u201d", "prompt": example},
            {"id": "rubric12", "name": "Large, with a rubric", "about": "The larger model, given our rule and the page", "prompt": rubric},
        ],
        "answers": [{
            "id": i, "q": q, **graded(i, "base", answers[f"{i}|base"][0]), **(rule(i) if i in labels.CARDS else {}),
            "judges": {"vague4": says_pass(small, f"{i}|vague"), "rubric4": says_pass(small, f"{i}|rubric"), "vague12": says_pass(large, f"{i}|vague"), "rubric12": says_pass(large, f"{i}|rubric")},
        } for i, _, _, _, q in LOG],
    })


def swap():
    said, answers, text = load("judge-pairs"), load("log"), {x[0]: x[4] for x in LOG}
    pick = lambda key: 0 if said[key][0].strip().upper().startswith("A") else 1  # noqa: E731
    save("swap", {"pairs": [{
        "q": text[i], "a": flat(answers[f"{i}|{first}"][0]), "b": flat(answers[f"{i}|{second}"][0]), "first": pick(f"{i}|ab"), "second": pick(f"{i}|ba"),
    } for i, first, second in labels.PAIRS]})


def runs_right(query):
    """Run a query on a small database and compare the rows with the right ones."""
    db = sqlite3.connect(":memory:")
    db.executescript(
        "create table students(id integer, name text); create table loans(id integer, student_id integer, book text);"
        "insert into students values (1,'Zoe'),(2,'Adam'),(3,'Mia');"
        "insert into loans values (1,1,'a'),(2,1,'b'),(3,2,'a');"
    )
    try:
        return [(r[0], r[1]) for r in db.execute(query)] == [("Adam", 1), ("Mia", 0), ("Zoe", 2)]
    except (sqlite3.Error, IndexError):
        return False


def graders():
    made, judged, larger = load("to-grade") | {"sql": make_judges.sql_mix(RAW)}, load("judge-bench"), load("judge-bench-12b")
    passed = lambda key: {"judge": says_pass(judged, key), "judge12": says_pass(larger, key)}  # noqa: E731
    code = lambda t: re.sub(r"^```\w*\n|\n?```$", "", t.strip())  # noqa: E731
    sort = [{"q": m, "text": flat(made[f"sort|{i}"][0]), "ok": flat(made[f"sort|{i}"][0]).strip(".") == labels.SORT[i], "want": labels.SORT[i], **passed(f"sort|{i}|0")} for i, m in enumerate(make_other.MESSAGES)]
    fact = [{"q": q, "text": flat(made[f"fact|{i}"][0]), "ok": labels.FACT[i], **passed(f"fact|{i}|0")} for i, q in enumerate(make_other.ASKED)]
    sql = [{"text": code(t), "ok": labels.SQL[i][0], "why": labels.SQL[i][1], "run": runs_right(code(t)), **passed(f"sql|{i}")} for i, t in enumerate(made["sql"])]
    reply = [{"text": flat(t), "ok": labels.REPLY[i][0], "why": labels.REPLY[i][1], **passed(f"reply|{i}")} for i, t in enumerate(made["reply"])]
    save("graders", {"tasks": [
        {"id": "sort", "name": "Sort a message", "ask": "Put each student message into one of six groups: Courses, Money, Library, Accounts, Housing or Health.", "judge": "The model sees the message and the group, and is asked whether the group is right.", "answers": sort},
        {"id": "fact", "name": "State a fact", "ask": "What time does the library close on Saturday? The right answer is 8 pm.", "exact": "8 pm", "has": "8 pm", "judge": "The model is told that the right answer is 8 pm, and asked whether each answer is right.", "answers": fact},
        {"id": "sql", "name": "Write a query", "ask": "List every student\u2019s name and how many books they have on loan, including students with none, in order of name.", "exact": labels.SQL_EXPECTED, "has": "left join", "judge": "The model is shown the task and the query, and asked whether the query is right.", "answers": sql},
        {"id": "reply", "name": "Write a reply", "ask": "A student left a course in week 4 because their father got sick, and asks for the tuition and the lab fee back. The rules say no.", "exact": labels.REPLY_EXPECTED, "has": "lab fee", "judge": "The model gets the refund page and a rubric: say that no tuition comes back, say that the lab fee does not come back once the first lab has met, and suggest nothing that the page contradicts.", "answers": reply},
    ]})


# ---- Lesson 21 ----


def repeat():
    runs, answers = load("repeat"), json.loads((HERE.parent / "part1/jobs/lesson4-answers.json").read_text())
    jobs = json.loads((HERE / "jobs/repeat.json").read_text())
    ok = {j["id"]: [right_answer(j["id"], t, answers[j["id"]]) for t in runs[j["id"]]] for j in jobs}
    names = [re.search(r"(?:Message|Question): (.+)|^(.+?) Answer in one", j["user"], re.M) for j in jobs]
    save("repeat", {
        "tests": len(jobs), "questions": [m[1] or m[2] for m in names],
        "always": sum(all(v) for v in ok.values()), "never": sum(not any(v) for v in ok.values()), "mixed": sum(any(v) and not all(v) for v in ok.values()),
        "runs": [{"score": sum(v[i] for v in ok.values()), "ok": [v[i] for v in ok.values()]} for i in range(10)],
    })


def puzzles():
    runs = load("puzzles")
    out = []
    for key, name, old_parts, new_parts, old_truth, new_truth in labels.PUZZLES:
        side = lambda v, parts, truth: {"parts": parts, "truth": truth, "answers": [{"text": flat(t), "ok": ok} for t, ok in zip(runs[f"{key}|{v}"], labels.PUZZLE_OK[f"{key}|{v}"])]}  # noqa: E731
        for v, parts in (("old", old_parts), ("new", new_parts)):
            assert "".join(parts) == make_other.PUZZLES[key][v == "new"], key
        out.append({"name": name, "old": side("old", old_parts, old_truth), "new": side("new", new_parts, new_truth)})
    save("puzzles", out)


def battles():
    small, large = load("battles-1b"), load("battles-4b")
    text = lambda runs, i: tidy(re.sub(r"^(\s*)[*-]\s+", "\\1\u2022 ", runs[f"b{i}"][0], flags=re.M)).replace("\n\n\n", "\n\n")  # noqa: E731
    out = []
    for i, small_first, best, small_verdict, large_verdict, why in labels.BATTLES:
        sides = [{"model": "Gemma 3 1B", "text": text(small, i), "verdict": small_verdict}, {"model": "Gemma 3 4B", "text": text(large, i), "verdict": large_verdict}]
        order = sides if small_first else sides[::-1]
        out.append({"q": make_other.BATTLES[i], "sides": order, "best": None if best is None else [s["model"] for s in order].index(f"Gemma 3 {best}"), "why": why})
    save("battles", out)


if __name__ == "__main__":
    DATA.mkdir(exist_ok=True)
    chosen = sys.argv[1:]
    for build in (log, sets, judges, swap, graders, repeat, puzzles, battles):
        if not chosen or build.__name__ in chosen:
            build()
