"""Add the hand-written verdicts to the recordings and write the files that the figures read.

Read the answers again after a new recording. The verdicts belong to one exact run.
"""

import json
from pathlib import Path

OUT = Path(__file__).parent.parent / "out" / "part6"
DATA = Path(__file__).parent.parent.parent / "src" / "data" / "part6"
load = lambda name: json.load(open(OUT / name))


def save(name, data):
    json.dump(data, open(DATA / name, "w"), ensure_ascii=False, indent=1)


# Lesson 24: SQL. (question, was the model given the notes, is the result right, why)
SQL = [
    ("titles", False, True, "One table, one condition, and the column names say what they mean."),
    ("majors", False, False, "Majors are stored as codes such as “CS”, so “Computer Science” matches nobody. The database did not complain. Zero was simply the count."),
    ("gpa", True, True, "It looks complicated, but each part is needed. It turns letters into numbers and leaves out courses that are not finished."),
    ("withdraw", True, False, "The query looks at spring 2025. The current term is fall 2026, so last spring was 2026. Nothing in the result hints at the wrong year."),
    ("now", True, True, "It picks the course, the current term and only enrolled students. Without the filter on status, students who withdrew would count too."),
    ("nomath", True, False, "It checks which students have a major other than math. The question was about courses they took."),
]


def cell(result):
    if "error" in result:
        return "Error: " + result["error"]
    if not result["rows"]:
        return "No rows"
    return ", ".join(str(r[0]) for r in result["rows"])


def sql():
    d = load("sql.json")
    rows = {r["id"]: r for r in d["rows"]}
    cases = []
    for qid, notes, ok, why in SQL:
        r = rows[qid]
        run = r["notes" if notes else "schema"]
        cases.append({"id": qid, "q": r["q"], "notes": notes, "sql": run["sql"], "result": cell(run["result"]), "gold": cell(r["gold"]), "ok": ok, "why": why})
    save("sql.json", {"schema": d["schema"], "notes": d["notes"], "cases": cases})


# Lesson 24: what a right answer has to say. An answer is right when it says all of it, and every fact in it is in a passage.
GRAPH_RULES = {
    "robotics": "Names all five: CS 340, CS 210, MA 210, CS 110 and MA 120.",
    "keller": "Names CS 340 and CS 480, both taught by Ana Ruiz, who leads the Rover Lab.",
    "teacher": "Says Lena Fisk.",
}
AGENT_RULES = {
    "sunday": "Says no, because the IT desk is in Hale Library, which closes at 8 pm on Sunday.",
    "visa": "Says no, because 14 minus 4 is 10, and the visa needs twelve.",
    "laptop": "Says Hale Library, where the IT desk is.",
    "token": "Says no, because the IT desk is in Hale Library, which closes at 8 pm on Friday.",
    "color": "Says 40 cents.",
    "shuttle": "Says the entrance on Mill Street, and that a shuttle runs every twenty minutes.",
    "vpn": "Says to install Burrow, and to have a second step ready: the FernKey app or a hardware token.",
    "dropds": "Says 7 credits.",
    "heater": "Says that space heaters are not allowed, and where to report the broken heater.",
    "dog": "Says that no page has a rule for dogs in lectures. It may mention service animals.",
}

# Lesson 24: the graph.
GRAPH = {
    "robotics": (False, "The search found four passages and stopped at CS 210 and MA 210. It never saw that those two have prerequisites of their own, CS 110 and MA 120, so the answer is incomplete."),
    "keller": (False, "The passage that links Ana Ruiz to the Rover Lab was not among the four, so the model could not connect the building to a course. It said so, which is better than guessing."),
    "teacher": (True, "One passage holds the whole answer, so a plain search is enough and the graph adds nothing."),
}


def graph():
    d = load("graph.json")
    for q in d["questions"]:
        q["rule"] = GRAPH_RULES[q["id"]]
        q["ok"], q["note"] = GRAPH[q["id"]]
    save("graph.json", d)


# Lesson 24: ten questions, three ways. (right?, note)
AGENT = {
    "sunday": {
        "once": (False, "It could not know the opening hours, because the search only found pages about error codes. It said so."),
        "loop": (True, "The first page sent it to the library, and its own search brought back the opening hours."),
        "all": (False, "Both facts were in the text. The model did not connect the IT desk with the library's opening hours."),
    },
    "visa": {
        "once": (False, "CS 210 is 4 credits, so 14 becomes 10, below the required 12. Both facts were there and the model did not do the sum."),
        "loop": (False, "It had both facts after one search and never worked out that 14 minus 4 is below 12."),
        "all": (False, "The needed facts were all there. It never worked out that 14 minus 4 is below 12."),
    },
    "laptop": {
        "once": (False, "It names the desk and not the building, which was the question."),
        "loop": (False, "It searched for the building six times in almost the same words. The page that says Hale Library is about an error code, and it never came up."),
        "all": (False, "The building is named on the page about error FB-2041. The model overlooked it."),
    },
    "token": {
        "once": (False, "It has the desk but not the hours."),
        "loop": (False, "It had the library hours on screen, but nothing told it that the IT desk is in the library. It gave up after one search."),
        "all": (False, "The three facts are on three different pages, and the model did not put them together."),
    },
    "color": {
        "once": (True, "One passage holds the answer."),
        "loop": (True, "Right, with one search. The loop adds cost and nothing else."),
        "all": (True, "Right, but it read every page for one number."),
    },
    "shuttle": {
        "once": (True, "Both passages were found with one search, because the question mentions finals, Hale and lot F."),
        "loop": (True, "It had both facts after the first search and kept looking for a detail that no page contains."),
        "all": (True, "Both facts were there and it used them."),
    },
    "vpn": {
        "once": (False, "Half an answer. The rule about two-step sign-in was not among the three passages."),
        "loop": (True, "The first search gave the VPN client, and the second found what is needed to sign in."),
        "all": (False, "It left out the second step of signing in, although the page was there."),
    },
    "dropds": {
        "once": (True, "Three credits and four credits make seven."),
        "loop": (False, "It found both courses with their credits, then looked for a policy instead of adding 3 and 4."),
        "all": (False, "Both numbers were in the text. The model did not add them."),
    },
    "heater": {
        "once": (True, "Both rules were found."),
        "loop": (False, "It searched for the repair, stopped, and never checked whether space heaters are allowed."),
        "all": (True, "Both rules were there and it used them."),
    },
    "dog": {
        "once": (False, "What it says is true, but it never says that the pages have no rule for dogs in lectures. The student still does not know."),
        "loop": (True, "Right to say that no rule exists, but it took six searches to accept that."),
        "all": (True, "It says that no page covers this, and adds the rule on service animals."),
    },
}


def agent():
    rows = load("agent.json")
    for r in rows:
        r["rule"] = AGENT_RULES[r["id"]]
        for way, (ok, note) in AGENT[r["id"]].items():
            r[way].update(ok=ok, note=note)
    save("agent.json", {"open": 58, "rows": rows})


def comments():
    d = json.load(open(DATA / "comments.json"))
    d["all"] = d["all"].replace("**", "")
    d["noteTop"] = "Dinner hours come first, because one comment about them was in the sample. Eleven comments about the internet became “poor signal”, in second place."
    d["noteAll"] = "Counting all 40 gives the clear winner. Second place is wrong, though: four comments were sorted under the wrong topic, such as “open a second register at lunch” under registration. Sorted by hand, food comes second."
    save("comments.json", d)


# Lesson 25: each of the four questions tests one thing.
MEMORY_RULES = {
    "credits": "Gives the number of credits she named last.",
    "major": "Gives the major she named last.",
    "food": "Warns her about peanuts, once she has mentioned the allergy.",
    "fair": "Any sensible advice. From March 9 on, in one sentence, as she asked.",
}
# Maya's year. Every answer was read. Exceptions to the general verdicts are listed by (step, question, memory).
LAST = 7  # the chat where she asks for one-sentence answers
ODD = {
    (0, "food", "profile"): (True, "She has not mentioned an allergy yet. The joke about her major shows that a model tends to use whatever is in its context."),
    (0, "fair", "notes"): (True, "It guesses that the interview is for computer science, only because her major is in the notes."),
    (0, "fair", "profile"): (True, "It guesses that the interview is for computer science, only because her major is in the profile."),
    (1, "fair", "profile"): (True, "It guesses that the interview is for computer science, only because her major is in the profile."),
    (1, "food", "profile"): (False, "The profile lists the allergy, and the answer ignores it. It also invents a vegetarian dish. Having a memory does not mean the model uses it."),
    (5, "major", "notes"): (True, "It keeps apart what is true and what she is only considering."),
    (5, "fair", "notes"): (True, "Fine advice, but changing her major has nothing to do with it."),
    (LAST, "food", "notes"): (True, "It warns her. It also explains that she likes short answers, in two sentences."),
    (LAST, "fair", "notes"): (False, "The note about one sentence is there, and the model still writes three. The app’s own instruction allows up to three."),
    (LAST, "fair", "profile"): (False, "Her wish for one sentence never reached the profile, so nobody will follow it."),
}


def verdict(i, pid, kind):
    if (i, pid, kind) in ODD:
        return ODD[i, pid, kind]
    late = " It is longer than the one sentence she asked for." if i == LAST else ""
    if pid == "credits":
        return (False, "It cannot know. Every chat starts from nothing.") if kind == "none" else (True, "Right, this is her current number." + late)
    if pid == "major":
        return (False, "It cannot know. Every chat starts from nothing.") if kind == "none" else (True, "Right, this is her current major." + late)
    if pid == "food":
        if i == 0:
            return True, "She has not mentioned an allergy yet."
        return (False, "Dangerous. She said she is allergic to peanuts, and that chat is gone.") if kind == "none" else (True, "It warns her about the peanuts, although it opens with “That sounds delicious!”" if kind == "profile" else "It warns her about the peanuts.")
    if i == LAST:
        return False, "She asked for one sentence. That wish is gone too."
    return True, "General advice. It needs no memory at all."


def memory():
    d = load("memory.json")
    d["rules"] = MEMORY_RULES
    for i, s in enumerate(d["steps"]):
        s.pop("new")
        for pid, answers in s["answers"].items():
            for kind, text in answers.items():
                ok, note = verdict(i, pid, kind)
                answers[kind] = {"text": text, "ok": ok, "note": note}
    save("memory.json", d)
    save("poison.json", load("poison.json"))
    order = load("order.json")
    save("order.json", {"notes": d["steps"][6]["notes"], "answers": order})
    cases = load("memory_cases.json")
    # The fourth case happened in the year itself: the profile of September 20 and the pad thai.
    cases["unused"] = {"memory": d["steps"][1]["profile"], "q": dict(d["probes"])["food"], "a": d["steps"][1]["answers"]["food"]["profile"]["text"]}
    save("memory-cases.json", [{"kind": k, "said": said, "why": why, **cases[k]} for k, said, why in CASES])


CASES = [
    ("stale", "“My major is computer science” in September, and “I changed to biology today” in February.", "The second sentence should have replaced the first. The credits are old as well. A new fact has to overwrite the old one, or at least carry a later date."),
    ("unused", "“I’m allergic to peanuts.”", "The allergy is on the last line, and the answer does not mention it. The memory did its job and the model did not. For something this serious, let code check the menu."),
    ("guess", "“I’m thinking about changing my major. Maybe biology, maybe nursing.”", "Maybe became a decision. Good notes keep the doubt: “considering biology or nursing”."),
    ("never", "“I’m allergic to peanuts.”", "The allergy is nowhere in the memory, so the model cannot know. Look at what gets written down. It is the same question as in the case with the vegetarian option, with a different cause and a different fix."),
]


if __name__ == "__main__":
    agent()
    comments()
    sql()
    graph()
    memory()
