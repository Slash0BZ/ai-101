"""Lesson 24. Ten questions, three ways: search once, search in a loop, or send every page."""

import json, re
from pathlib import Path

from ask import ask
from find import DOCS, IDS, OPEN, order

DATA = Path(__file__).parent.parent.parent / "src" / "data" / "part6"
ROLE = "You are the help assistant for Fernbrook University. "
RULE = """Use only the passages. Reply with exactly two lines:
FACTS: the facts from the passages that decide this question, and anything that is missing
ANSWER: one or two short sentences for the student. If the passages do not settle the question, say what you don't know."""
LOOP = ROLE + """You can search the help pages. Reply with exactly two lines. The first line is always:
FACTS: the facts found so far that decide this question, and what is still missing
The second line is one of these:
SEARCH: a few words that describe one missing fact
ANSWER: one or two short sentences for the student
Search while a fact is missing. Never repeat a search. Use only facts from the results. If the pages do not settle the question, say what you don't know."""
MOST = 6

# (id, question, the facts a right answer needs, a check)
Q = [
    ("sunday", "I got error FB-2041 and it's Sunday, 9 pm. Can I still get it fixed tonight?", ["fb2041", "lib-hours"]),
    ("visa", "I'm an international student with 14 credits. Is it safe to leave CS 210 in week 5?", ["cs210", "visa"]),
    ("laptop", "Which building do I go to if I want to borrow a laptop?", ["laptop", "fb2041"]),
    ("token", "I lost my hardware token for signing in, and it's Friday at 9 pm. Can I buy a new one now?", ["twofa", "fb2041", "lib-hours"]),
    ("color", "How much is a color page?", ["print"]),
    ("shuttle", "It's 1 am during finals and I'm in Hale. My car is in lot F. Which door do I leave by, and is there a ride?", ["lib-finals", "shuttle"]),
    ("vpn", "I'm at home and need an article from a library database. What do I install, and what do I need to sign in?", ["vpn", "twofa"]),
    ("dropds", "How many credits do I lose if I leave DS 210 and CS 201?", ["ds210", "cs201"]),
    ("heater", "My heater is broken. Can I use my own space heater until it's fixed, and who do I call?", ["banned", "repair"]),
    ("dog", "Can I bring my dog to lectures?", []),
]


def passages(ids):
    return "\n\n".join(f"[{n}] {DOCS[i]}" for n, i in enumerate(ids, 1))


def split(text):
    """The facts line and the answer."""
    facts = re.search(r"FACTS:\s*(.*?)(?=\n|SEARCH:|ANSWER:|$)", text, re.S)
    return facts.group(1).strip() if facts else "", re.sub(r"^.*ANSWER:\s*", "", text, flags=re.S)


def once(q, ids):
    r = ask(f"{ROLE}{RULE}\n\nPassages:\n{passages(ids)}\n\nStudent question: {q}", max=220)
    facts, text = split(r["text"])
    return {"facts": facts, "text": text, "sent": r["sent"], "seen": [int(i) for i in ids]}


def loop(q):
    turns, steps, sent = [{"u": f"{LOOP}\n\nStudent question: {q}"}], [], 0
    while True:
        r = ask(turns, max=220)
        sent += r["sent"]
        facts, text = split(r["text"])
        m = re.search(r"SEARCH:\s*(.+)", r["text"])
        if not m or "ANSWER:" in r["text"] or len(steps) == MOST:
            return {"facts": facts, "text": text, "sent": sent, "steps": steps}
        words = m.group(1).strip().strip('"')
        ids = order(words)[:3]
        steps.append({"facts": facts, "q": words, "seen": ids})
        left = "" if len(steps) < MOST else "\n\nThat was the last search. Answer now."
        turns += [{"m": r["text"]}, {"u": f"Results:\n{passages(ids)}{left}"}]


rows = []
for qid, q, need in Q:
    row = {"id": qid, "q": q, "need": [IDS.index(n) for n in need], "once": once(q, order(q)[:3]), "loop": loop(q), "all": once(q, OPEN)}
    rows.append(row)
    print(f"\n== {q}  needs {need}")
    print("  once", row["once"]["sent"], [IDS[i] for i in row["once"]["seen"]], "|", row["once"]["text"])
    for s in row["loop"]["steps"]:
        print("    ~", s["facts"], "\n    >", s["q"], [IDS[i] for i in s["seen"]])
    print("  loop", row["loop"]["sent"], "|", row["loop"]["text"])
    print("  all ", row["all"]["sent"], "|", row["all"]["text"], flush=True)
json.dump(rows, open(Path(__file__).parent.parent / "out" / "part6" / "agent.json", "w"), ensure_ascii=False, indent=1)
