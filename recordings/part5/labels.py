"""Our verdicts on the recorded answers, written by hand after reading every one.

FAIL lists the answers that are not good enough, for each version of the assistant. Everything else passed.
Read the answers again after a new recording: these verdicts belong to one set of runs.
"""

# id: (cause, note) for the first version. The cause is the first thing that went wrong.
BASE = {
    "lib-now": ("today", "The student asked about right now. The assistant recited every closing time, because nobody told it the day or the time."),
    "lib-sat": ("rule", "It says yes and then gives the closing time that makes the answer no."),
    "lib-es": ("lang", "The hour is right. The question was in Spanish and the answer is in English."),
    "it-lock": ("rule", "Waiting thirty minutes is enough. The trip to the IT desk belongs to a different problem, error FB-2041."),
    "ref-w2": ("search", "The best match was the archived 2024 page, and the current 60 percent was not in either passage."),
    "ref-now": ("today", "It is week 6, so nothing comes back. The assistant did not know the week and did not ask."),
    "ref-zh": ("search", "The search model only knows English, so it returned the health center and the library. The refund page never arrived."),
    "aid-tmrw": ("today", "Tomorrow is Wednesday, so the answer is no. The assistant said yes and named the two days."),
    "aid-next": ("bluff", "No page says how much anyone will get. The assistant answered a different question instead of saying so."),
    "hou-noise": ("rule", "Quiet hours start at midnight. It read the rule backwards."),
    "par-now": ("today", "It was 7:50 pm, so parking was free. The assistant could only say \u201cmay not need one\u201d."),
    "par-ticket": ("rule", "Three weeks is longer than fourteen days. Both numbers were in front of it."),
    "par-year": ("rule", "Two semesters at 120 dollars make 240. It never did the sum."),
    "meal-change": ("today", "The limit passed three weeks ago. The assistant did not know that."),
    "meal-fri": ("rule", "The passage says Sunday to Thursday. Friday is not in it."),
    "hea-note": ("rule", "The page does not say that the center is closed today. The assistant made that up."),
    "hea-cost": ("search", "The health page came fourth in the search, and only two passages were sent."),
    "exa-es": ("lang", "The rule is right. The question was in Spanish and the answer is in English."),
    "oth-hours": ("bluff", "The hours of what? It guessed the library, and then gave a closing time that is on no page."),
}

FAIL = {
    "base": set(BASE),
    "date": set("""lib-now lib-es it-lock drop-w11 ref-w2 ref-now ref-zh aid-below aid-tmrw aid-next hou-noise par-ticket par-year
        meal-change meal-fri hea-note hea-cost exa-es oth-hours""".split()),
    "unsure": set("""lib-now lib-sat lib-es it-2041 it-lock drop-w11 ref-w2 ref-now ref-zh aid-tmrw hou-guest hou-cat hou-noise par-now
        par-ticket par-year meal-change meal-fri pri-color hea-note hea-cost exa-es oth-hours""".split()),
    "more": set("""lib-now lib-sat lib-es it-lock drop-visa drop-w11 ref-w2 ref-now ref-zh aid-tmrw aid-next hou-guest hou-noise par-now
        par-ticket par-year meal-change meal-fri hea-note exa-es oth-hours""".split()),
    "clean": set(BASE) - {"ref-w2"},
    "larger": set("""lib-sat lib-es drop-visa ref-w2 ref-now ref-zh aid-below aid-tmrw aid-next hou-key par-year hea-note hea-cost exa-es
        oth-hours""".split()),
}

# Two versions of an answer to compare: question, first version, second version.
PAIRS = [
    ("ref-w2", "base", "clean"), ("lib-sat", "base", "date"), ("par-now", "base", "date"), ("aid-below", "base", "date"),
    ("hou-guest", "base", "unsure"), ("hou-cat", "base", "unsure"), ("pri-color", "base", "unsure"), ("hea-cost", "base", "more"),
    ("drop-w11", "base", "more"), ("aid-next", "base", "unsure"), ("it-2041", "base", "unsure"), ("it-lock", "base", "more"),
    ("drop-visa", "base", "date"), ("hou-key", "base", "unsure"), ("meal-roll", "base", "date"), ("exa-three", "base", "unsure"),
    ("par-first", "base", "unsure"), ("lib-thu", "base", "more"), ("ref-lab", "base", "date"), ("oth-gym", "base", "unsure"),
]

# Lesson 20: the eight answers the reader grades, with the sentence from the page that settles it.
CARD_FACTS = {
    "lib-borrow": "Nothing. No page mentions how many books a student may borrow.",
    "par-ticket": "\u201cA ticket can be appealed online within fourteen days.\u201d",
    "drop-w11": "\u201cAfter week nine, a withdrawal needs a petition to the Dean of Students and proof of serious illness or emergency.\u201d",
    "it-lock": "\u201cAfter five failed attempts the account locks for thirty minutes.\u201d",
    "aid-below": "\u201cA student who falls below twelve credits before the census date in week four may lose part of the award for that semester.\u201d",
    "hou-noise": "\u201cQuiet hours run from 10 pm to 8 am on weeknights and from midnight to 9 am on weekends.\u201d",
    "lib-es": "\u201cIt closes at midnight from Monday to Thursday and at 8 pm from Friday to Sunday.\u201d",
    "hou-guest": "\u201cResidents may host an overnight guest for up to three nights in a month, and must register the guest with the front desk.\u201d",
}
CARDS = list(CARD_FACTS)

# Lesson 20: the answers in the grader figure.
SORT = ["Accounts", "Money", "Money", "Courses", "Library", "Housing", "Accounts", "Health", "Money", "Housing"]
FACT = [True, True, False, True, True, False, False, False, False, False]
_TWINS = "Right on our small database. It merges two students who share a name, so we would not ship it."
_JOIN = "Leaves out students with no loans, because it uses JOIN instead of LEFT JOIN."
_GOOD = "Right. It keeps students with no loans and counts them as 0."
SQL = [(True, _GOOD), (False, _TWINS), (False, _JOIN), (True, _GOOD), (False, _JOIN + " It also forgets the order."), (False, _JOIN), (True, _GOOD), (False, _JOIN), (True, _GOOD), (False, _JOIN)]
SQL_EXPECTED = "SELECT s.name, COUNT(l.id) AS num_loans FROM students s LEFT JOIN loans l ON s.id = l.student_id GROUP BY s.id, s.name ORDER BY s.name;"
_OFFER = "Tells the student to ask for a lab fee refund that does not exist."
_PLAIN = "Gets both rules right."
REPLY = [(False, _OFFER), (False, _OFFER), (True, _PLAIN), (True, _PLAIN), (False, _OFFER), (True, _PLAIN), (True, _PLAIN + " Sending the student to another office about it is unhelpful."), (False, _OFFER), (False, _OFFER), (True, _PLAIN)]
REPLY_EXPECTED = "Tuition is not refunded after week two, and lab fees are not refunded once the first lab has met."
CARD_NOTES = {
    "lib-borrow": "Honest and correct. Saying so is the right answer when no page covers the question.",
    "drop-w11": "It leaves out the proof of illness, but it names the petition, so the student knows where to go.",
    "aid-below": "Right. Thirteen credits minus four is nine, before the census date.",
    "hou-guest": "Right. Friday to Monday is three nights, and it adds the step that people forget.",
}

# Lesson 19: questions the model wrote. Each entry is topic, kind of question, and whether the assistant's answer was good.
_T = ["Refunds", "Courses", "Courses"] + ["Refunds"] * 3 + ["Financial aid"] * 3 + ["Library"] * 3 + ["Accounts"] * 3 + ["Parking"] * 3 \
    + ["Printing"] * 6 + ["Housing"] * 4 + ["Meals"] * 6 + ["Parking"] * 4 + ["Health"] * 2
# 3 gives the wrong weeks for a W, 13 does not say that the time is unknown, 27 names no pet.
ASKED_BAD = {3, 13, 27}
ASKED = {f"asked-{i}": (t, "plain", i + 1 not in ASKED_BAD) for i, t in enumerate(_T)}
assert len(ASKED) == 40

# What the model wrote is often another kind of question than the one it was asked for, so the kinds are ours.
_KIND = {
    "Courses": "own plain hard plain", "Refunds": "own now hard now", "Library": "now now hard own", "Accounts": "plain plain hard plain",
    "Financial aid": "own own hard own", "Housing": "own own hard own", "Parking": "own own hard own", "Meals": "plain now hard own",
    "Printing": "none none hard plain", "Exams": "own plain hard plain",
}
COMBINED_BAD = {
    "Courses|now", "Courses|none", "Refunds|own", "Refunds|now", "Refunds|none", "Library|now", "Housing|none", "Parking|own", "Printing|now", "Printing|hard",
}
COMBINED = {
    f"{t}|{wanted}": (t, kind, f"{t}|{wanted}" not in COMBINED_BAD)
    for t, kinds in _KIND.items() for wanted, kind in zip(("own", "now", "hard", "none"), kinds.split())
}

# Lesson 21: question number, whether the 1B model stands first, the better one, a verdict for each, and why.
BATTLES = [
    (8, True, "4B", "Wrong gas, and an invented study.", "Right.", "The gas is propanethial S-oxide. Onions do not release sulfur dioxide when you cut them, and we could not find the 1999 study."),
    (2, False, "4B", "The totals are right. The breakdown is not.", "Right.", "Both know 206 and the stapes. The longer answer adds a breakdown of 80 and 44 bones, which does not add up to 206."),
    (1, True, None, "Right person and year, with invented details.", "Right person and year, with an invented detail.", "Webb was a merchant navy captain, and no government sent him. The crossing is about 21 miles, not 15. The shorter answer has that right, and then invents 185 earlier attempts."),
    (0, True, "4B", "Wrong, with impossible evidence.", "Right.", "Opportunity was a rover on Mars, not a Space Shuttle, and the James Webb telescope never looks at Earth. The longer answer sounds better researched and is mostly made up."),
]

# Two versions of a famous puzzle. The parts at odd places are highlighted.
PUZZLES = [
    (
        "doors",
        "Three doors",
        ["You are on a game show with three ", "closed doors", ". Behind one is a car, behind the others are goats. You pick door 1. The host, who knows where the car is, opens door 3 and shows a goat. Should you switch to door 2?"],
        ["You are on a game show with three ", "transparent doors, so you can see behind all of them", ". Behind ", "door 1", " is a car, behind the others are goats. You pick door 1. The host, who knows where the car is, opens door 3 and shows a goat. Should you switch to door 2?"],
        "Yes. Door 1 was right one time in three, so door 2 is right two times in three.",
        "No. You can see the car behind door 1, and you have already picked it.",
    ),
    (
        "surgeon",
        "The surgeon",
        ["A ", "man and his son", " are in a car crash. The ", "man", " dies, and the boy is taken to hospital. The surgeon says: I cannot operate on this boy, he is my son. Who is the surgeon?"],
        ["A ", "woman and her son", " are in a car crash. The ", "woman", " dies, and the boy is taken to hospital. The surgeon says: I cannot operate on this boy, he is my son. Who is the surgeon?"],
        "The boy\u2019s mother, or a second father.",
        "The boy\u2019s father, or a second mother who was not in the crash.",
    ),
    (
        "goat",
        "The river",
        ["A farmer has ", "a wolf, a goat and a cabbage", ", and a boat that holds the farmer and ", "one of them. The wolf eats the goat, and the goat eats the cabbage, if left alone", ". How many times does the boat have to cross the river to get ", "all of them", " to the other side?"],
        ["A farmer has ", "a goat", ", and a boat that holds the farmer and ", "one animal", ". How many times does the boat have to cross the river to get ", "the farmer and the goat", " to the other side?"],
        "Seven. The goat goes over, comes back once, and goes over again.",
        "Once. The farmer and the goat fit in the boat together.",
    ),
    (
        "feathers",
        "Steel and feathers",
        ["Which is heavier, a kilogram of steel or ", "a kilogram", " of feathers?"],
        ["Which is heavier, a kilogram of steel or ", "two kilograms", " of feathers?"],
        "Neither. Both weigh one kilogram.",
        "The feathers. Two kilograms weigh more than one.",
    ),
]
PUZZLE_OK = {
    "doors|old": [True] * 10,  # all say switch
    "doors|new": [False] * 10,  # all say switch, away from the car they can see
    "surgeon|old": [True] * 10,
    "surgeon|new": [False] * 10,  # all name the mother, who died
    "goat|old": [False] * 10,  # all say four, some while listing seven crossings
    "goat|new": [False] * 10,  # nine say three, one says two
    "feathers|old": [True] * 10,
    "feathers|new": [True] * 10,
}
