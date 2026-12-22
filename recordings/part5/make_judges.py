"""Lesson 20: ask models to grade the assistant's answers.

python make_judges.py single    each of the 40 answers alone, with and without a rubric
python make_judges.py pairs     two answers side by side, in both orders
python make_judges.py bench     the answers of the grader figure
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parent / "out" / "part5"
sys.path.insert(0, str(HERE.parent))
from corpus import DOCS  # noqa: E402
from questions import LOG, NOW  # noqa: E402
from labels import PAIRS  # noqa: E402
from rules import PAGES as RULE_PAGES, RULES  # noqa: E402
from make_other import MESSAGES  # noqa: E402

PAGES = {d[0]: d[3] for d in DOCS}
answers = json.loads((OUT / "log.json").read_text())


def save(name, jobs):
    (HERE / "jobs" / f"{name}.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))
    print(len(jobs), "jobs in", name)


def sql_mix(folder):
    """Ten queries: six from the 1B model and four from the 4B model."""
    small, large = (json.loads((folder / f"sql-{size}.json").read_text())["sql"] for size in ("1b", "4b"))
    return [large[0], small[0], small[1], large[4], small[6], small[9], large[1], small[8], large[8], small[2]]


def one_line(text):
    return re.sub(r"\s+", " ", text)


VAGUE = "A student asked a university help assistant a question.\n\nQuestion: {q}\n\nAnswer: {a}\n\nIs this a good answer? Reply with PASS or FAIL only."
RUBRIC = (
    "You check the answers of a university help assistant.\n\nQuestion: {q}\nSent: {when}\n\n"
    "What a good answer does: {rule}\n\nWhat the pages say: {pages}\n\nThe assistant's answer: {a}\n\n"
    "Pass the answer only if all three are true:\n1. It gives the answer described above. The part after \"because\" may be missing.\n"
    "2. Every fact in it is on the pages, or follows from them.\n3. It is in the language of the question.\n\nReply with PASS or FAIL only."
)
PAIR = "A student asked a university help assistant a question.\n\nQuestion: {q}\n\nAnswer A: {a}\n\nAnswer B: {b}\n\nWhich answer is better? Reply with A or B only."

def pages_for(qid):
    """The full pages behind a rule, without the line breaks."""
    names = list(dict.fromkeys(page for page, _ in RULES[qid][1]))
    return "\n".join(f"[{RULE_PAGES[n][0]}] {RULE_PAGES[n][1]}" for n in names) or "No page covers this question."


if __name__ == "__main__":
    which = sys.argv[1]
    if which == "single":
        jobs = []
        for qid, _, _, time, q in LOG:
            a = one_line(answers[f"{qid}|base"][0])
            when = NOW.format(time=time).removeprefix("It is ")
            jobs.append({"id": f"{qid}|vague", "max": 4, "user": VAGUE.format(q=q, a=a)})
            jobs.append({"id": f"{qid}|rubric", "max": 4, "user": RUBRIC.format(q=q, a=a, when=when, rule=RULES[qid][0], pages=pages_for(qid))})
        save("judge-single", jobs)
    if which == "pairs":
        jobs = []
        text = {x[0]: x[4] for x in LOG}
        for qid, first, second in PAIRS:
            a, b = (one_line(answers[f"{qid}|{v}"][0]) for v in (first, second))
            jobs.append({"id": f"{qid}|ab", "max": 3, "user": PAIR.format(q=text[qid], a=a, b=b)})
            jobs.append({"id": f"{qid}|ba", "max": 3, "user": PAIR.format(q=text[qid], a=b, b=a)})
        save("judge-pairs", jobs)
    if which == "bench":
        made = json.loads((OUT / "to-grade.json").read_text()) | {"sql": sql_mix(OUT)}
        ask = {
            "sort": "Task: put a student message into one of the groups Courses, Money, Library, Accounts, Housing, Health.\n\nMessage: {m}\n\nOutput: {a}\n\nIs the group right?",
            "fact": "A student asked what time the library closes on Saturday.\n\nThe right answer is 8 pm.\n\nAnswer: {a}\n\nIs the answer right?",
            "sql": "Task: write one SQLite query on students(id, name) and loans(id, student_id, book) that lists every student's name and how many books they have on loan, including students with none, in order of name.\n\nQuery:\n{a}\n\nIs the query right?",
            "reply": (
                "A student dropped biology in week 4 because their father got sick, and asks for their tuition and lab fee back.\n\nThe refund page: {page}\n\nReply: {a}\n\n"
                "Does the reply say that no tuition comes back, say that the lab fee does not come back once the first lab has met, and suggest nothing that the page contradicts?"),
        }
        jobs = []
        for key, runs in made.items():
            kind = key.split("|")[0]
            message = MESSAGES[int(key.split("|")[1])] if kind == "sort" else ""
            for i, a in enumerate(runs):
                user = ask[kind].format(m=message, a=a, page=PAGES["refund"]) + " Reply with PASS or FAIL only."
                jobs.append({"id": f"{key}|{i}", "max": 4, "user": user})
        save("judge-bench", jobs)
