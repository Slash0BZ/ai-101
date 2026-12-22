"""Write the prompts for everything except the assistant's log: generated questions, answers to grade, puzzles, battles."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from corpus import DOCS  # noqa: E402

PAGES = {d[0]: d[3] for d in DOCS}


def save(name, jobs):
    (HERE / "jobs" / f"{name}.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))


# ---- Lesson 19: questions written by the model ----
every_page = "\n\n".join(f"{title}: {text}" for key, title, _, text in DOCS if key != "refund24")
jobs = [{
    "id": "asked", "t": 1, "max": 1400,
    "user": f"These are the help pages of Fernbrook University.\n\n{every_page}\n\nWe are testing an assistant that answers student questions from these pages. "
            "Write 40 different test questions that a student might ask. Return a numbered list and nothing else.",
}]
SITUATIONS = {
    "own": "The student describes their own situation in one or two sentences, and at least two rules from the page matter.",
    "now": "The answer depends on today's date or the time right now. The student does not say what the date or the time is.",
    "hard": "The student types in a hurry on a phone, with typos, no capital letters and missing details.",
    "none": "The question is about this topic, but the page does not contain the answer.",
}
TOPIC_PAGES = {
    "Courses": "drop", "Refunds": "refund", "Library": "library", "Accounts": "it", "Financial aid": "aid",
    "Housing": "housing", "Parking": "parking", "Meals": "dining", "Printing": "print", "Exams": "exams",
}
for topic, page in TOPIC_PAGES.items():
    for kind, about in SITUATIONS.items():
        jobs.append({
            "id": f"{topic}|{kind}", "t": 1, "max": 90,
            "user": f"Help page:\n{PAGES[page]}\n\nWrite one message that a student might send to the university's help assistant. {about} Reply with the message only.",
        })
save("questions", jobs)

# ---- Lesson 20: answers to grade ----
GROUPS = "Courses, Money, Library, Accounts, Housing, Health"
MESSAGES = [
    "The portal says I'm locked out for thirty minutes", "why was i charged twice this month", "My scholarship hasn't shown up yet",
    "I want out of chemistry before it hits my transcript", "Do I have to pay if I return a book late?", "Can my sister sleep over this weekend?",
    "Someone else is using my email address to send messages", "I think I sprained my ankle at practice", "Who do I ask about paying in installments?",
    "The heater in my room is broken",
]
jobs = [{"id": f"sort|{i}", "t": 1, "max": 20, "user": f"Sort this student message into one of these groups: {GROUPS}.\n\nMessage: {m}\n\nReply with the group name only."} for i, m in enumerate(MESSAGES)]
ASKED = [
    "What time does the library close on Saturday?", "when does the library close saturday", "library hours for saturday?",
    "Is the library open late on Saturdays?", "Can I study in the library until 11 on Saturday night?", "i want to be in the library sat evening, how long can i stay",
    "What are the library's hours on weekends?", "Do I have to leave the library by a certain time on Saturday?",
    "What time does Hale close on Saturdays?", "How late is the library open on Saturday compared to Thursday?",
]
# The last four questions get only the first 28 words of the page, which stop in the middle of the closing times.
start = " ".join(PAGES["library"].split()[:28])
jobs += [
    {"id": f"fact|{i}", "t": 1, "max": 70, "user": f"Page:\n{PAGES['library'] if i < 6 else start}\n\nA student asks: {q}\n\nAnswer the student briefly."} for i, q in enumerate(ASKED)
]
jobs += [
    {"id": "reply", "n": 10, "t": 1, "max": 150, "user": (
        f"Page:\n{PAGES['refund']}\n\nA student writes: I dropped biology in week 4 because my dad got sick. Can I please get my tuition back? I also paid a lab fee.\n\n"
        "Write the help desk's reply in two to four sentences.")},
]
save("to-grade", jobs)

# The 4B model writes this query correctly every time and the 1B model rarely does, so the figure mixes the two.
save("sql", [{"id": "sql", "n": 10, "t": 1, "max": 160, "user": (
        "Two SQLite tables:\nstudents(id, name)\nloans(id, student_id, book)\n\n"
        "Write one query that lists every student's name and how many books they have on loan, including students with none, in order of name. Reply with the SQL only.")}])

# ---- Lesson 21: famous puzzles, as written and with one change ----
END = " Answer in one or two sentences."
PUZZLES = {
    "doors": (
        "You are on a game show with three closed doors. Behind one is a car, behind the others are goats. You pick door 1. The host, who knows where the car is, opens door 3 and shows a goat. Should you switch to door 2?",
        "You are on a game show with three transparent doors, so you can see behind all of them. Behind door 1 is a car, behind the others are goats. You pick door 1. The host, who knows where the car is, opens door 3 and shows a goat. Should you switch to door 2?",
    ),
    "surgeon": (
        "A man and his son are in a car crash. The man dies, and the boy is taken to hospital. The surgeon says: I cannot operate on this boy, he is my son. Who is the surgeon?",
        "A woman and her son are in a car crash. The woman dies, and the boy is taken to hospital. The surgeon says: I cannot operate on this boy, he is my son. Who is the surgeon?",
    ),
    "goat": (
        "A farmer has a wolf, a goat and a cabbage, and a boat that holds the farmer and one of them. The wolf eats the goat, and the goat eats the cabbage, if left alone. How many times does the boat have to cross the river to get all of them to the other side?",
        "A farmer has a goat, and a boat that holds the farmer and one animal. How many times does the boat have to cross the river to get the farmer and the goat to the other side?",
    ),
    "feathers": (
        "Which is heavier, a kilogram of steel or a kilogram of feathers?",
        "Which is heavier, a kilogram of steel or two kilograms of feathers?",
    ),
}
save("puzzles", [{"id": f"{k}|{v}", "n": 10, "t": 1, "max": 90, "user": text + END} for k, pair in PUZZLES.items() for v, text in zip(["old", "new"], pair)])

# ---- Lesson 21: battles between a small model that may write at length and a larger one told to be brief ----
BATTLES = [
    "Can you see the Great Wall of China from space?",
    "Who was the first person to swim across the English Channel?",
    "How many bones does an adult human have, and which is the smallest?",
    "Which country has the most time zones?",
    "How long does sunlight take to reach Earth, and why does it vary?",
    "Do we only use 10 percent of our brain?",
    "Why do we see the same side of the Moon all the time?",
    "What is the longest word in English that uses only one vowel letter?",
    "Why do onions make you cry?",
    "Is glass a liquid?",
]
save("battles-1b", [{"id": f"b{i}", "max": 450, "user": q} for i, q in enumerate(BATTLES)])
save("battles-4b", [{"id": f"b{i}", "max": 120, "user": f"{q} Answer in one to three sentences."} for i, q in enumerate(BATTLES)])
