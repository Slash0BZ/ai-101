"""The tasks for lessons 36 and 37: prompts, hand-written test sets and answer checks."""
import json
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))

GROUPS = ["Courses", "Money", "Library", "Accounts", "Housing", "Health"]

# The 20 messages from "Choosing a model", then 40 more. All were written and labeled by hand.
SORT_TEST = [
    ("My advisor says I need one more elective. How do I add it?", "Courses"),
    ("The portal says I'm locked out for thirty minutes", "Accounts"),
    ("why was i charged twice this month", "Money"),
    ("My roommate keeps playing music at 2 am", "Housing"),
    ("Is there somewhere quiet to read on Sunday evening?", "Library"),
    ("I've had a fever since Tuesday", "Health"),
    ("Can I take statistics next fall instead?", "Courses"),
    ("I got a new phone and now the login code never arrives", "Accounts"),
    ("My scholarship hasn't shown up yet", "Money"),
    ("The heater in my room is broken", "Housing"),
    ("Do I have to pay if I return a book late?", "Library"),
    ("Where do I get a flu shot?", "Health"),
    ("I want out of chemistry before it hits my transcript", "Courses"),
    ("I can't remember the answer to my security question", "Accounts"),
    ("Who do I ask about paying in installments?", "Money"),
    ("Can my sister sleep over this weekend?", "Housing"),
    ("The book I need is checked out until March", "Library"),
    ("I think I sprained my ankle at practice", "Health"),
    ("Two of my lectures are at the same time", "Courses"),
    ("Someone else is using my email address to send messages", "Accounts"),
    ("it keeps saying wrong password but i know its right", "Accounts"),
    ("Is there a waitlist for organic chemistry?", "Courses"),
    ("The washing machine on the third floor eats my coins", "Housing"),
    ("When is the tuition deadline?", "Money"),
    ("I haven't slept properly in two weeks and I feel awful", "Health"),
    ("Can I renew my loan online?", "Library"),
    ("My username still has my old last name in it", "Accounts"),
    ("There is mold in our bathroom", "Housing"),
    ("How many credits do I need to graduate?", "Courses"),
    ("I was billed for a parking permit I never bought", "Money"),
    ("Do you have study rooms with a whiteboard?", "Library"),
    ("Can I talk to a counselor this week?", "Health"),
    ("I never got the verification email", "Accounts"),
    ("Am I allowed to audit a graduate seminar?", "Courses"),
    ("How do I switch to a single room?", "Housing"),
    ("My financial aid letter has the wrong amount", "Money"),
    ("I ran out of my asthma inhaler", "Health"),
    ("Where do I drop off books after closing time?", "Library"),
    ("How do I turn on two-step sign in?", "Accounts"),
    ("The professor said I need her signature to enroll late", "Courses"),
    ("Are candles allowed in the dorm?", "Housing"),
    ("Can I get a refund for the lab fee?", "Money"),
    ("Do you treat allergies without an appointment?", "Health"),
    ("I left my laptop on the second floor near the magazines", "Library"),
    ("The site logs me out every five minutes", "Accounts"),
    ("Does my transfer class count for the math requirement?", "Courses"),
    ("Someone broke the lock on our front door", "Housing"),
    ("How do I set up a payment plan?", "Money"),
    ("I fainted in the gym this morning", "Health"),
    ("Can alumni still borrow novels?", "Library"),
    ("Please unlock my student portal", "Accounts"),
    ("Is the seminar on Thursday required for my major?", "Courses"),
    ("The people upstairs are throwing another party", "Housing"),
    ("My work-study check is late", "Money"),
    ("Do I need any vaccines before the semester starts?", "Health"),
    ("How do I get a journal article you don't have?", "Library"),
    ("I think my account was hacked", "Accounts"),
    ("Can I change my grade option to pass/fail?", "Courses"),
    ("When can I move my boxes in?", "Housing"),
    ("What does the health insurance on my bill cost me each term?", "Money"),
]


def sort_prompt(message):
    return (
        f"Sort this student message into one of these groups: {', '.join(GROUPS)}.\n\n"
        f"Message: {message}\n\nReply with the group name only."
    )


# A second skill: turn a time in a message into the calendar's own format, such as TUE 15:00.
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
CODE = {d: d[:3].upper() for d in DAYS}
TRAIN_FORMS = [
    "Can we meet on {d} at {t}?", "My exam is {d} at {t}.", "The lab starts at {t} on {d}.",
    "Is {d}, {t} still free?", "I could come by {d} around {t}.", "Study group is {t} on {d}, right?",
    "They moved the talk to {d} at {t}.", "I have a shift that ends at {t} on {d}.",
    "Please book me in for {d} at {t}.", "Does {t} on {d} work for you?",
]
TEST_FORMS = [
    "The plumber is coming {d} at {t}, will anyone be home?", "Our bus leaves at {t} sharp on {d}.",
    "Office hours changed, now it's {d} at {t}.", "Could you call my mother on {d} at {t}?",
    "The pool opens at {t} this {d}.", "I'm free from {t} on {d}.",
]


def clock_items(forms, n, seed):
    rng = random.Random(seed)
    items = []
    for i in range(n):
        d, hour, half = rng.choice(DAYS), rng.randint(8, 21), rng.random() < 0.4
        spoken = f"{(hour - 1) % 12 + 1}{':30' if half else ''} {'am' if hour < 12 else 'pm'}"
        items.append((forms[i % len(forms)].format(d=d, t=spoken), f"{CODE[d]} {hour:02d}:{'30' if half else '00'}"))
    return items


def clock_prompt(message):
    return f"Write the day and time in this message in our calendar format.\n\nMessage: {message}\n\nReply with the calendar entry only."


# Simple questions with nothing to do with either skill, to see what a tuned model forgets.
GENERAL = [
    ("What is the capital of France?", ["paris"]), ("What is the opposite of hot?", ["cold"]),
    ("What color is a ripe banana?", ["yellow"]), ("How many legs does a spider have?", ["8", "eight"]),
    ("What do bees make?", ["honey"]), ("What is 2 + 3?", ["5", "five"]),
    ("Which planet do we live on?", ["earth"]), ("What is the capital of Japan?", ["tokyo"]),
    ("What is frozen water called?", ["ice"]), ("What language is spoken in Brazil?", ["portuguese"]),
    ("How many days are in a week?", ["7", "seven"]), ("Which animal says meow?", ["cat"]),
    ("What is the largest ocean?", ["pacific"]), ("Who wrote Romeo and Juliet?", ["shakespeare"]),
    ("What gas do we breathe in to live?", ["oxygen"]), ("What is the capital of Italy?", ["rome"]),
    ("How many months are in a year?", ["12", "twelve"]), ("What color is grass?", ["green"]),
    ("Which season comes after winter?", ["spring"]), ("What is the first letter of the alphabet?", ["a"]),
    ("What do you call a baby dog?", ["puppy"]), ("What is the capital of Spain?", ["madrid"]),
    ("Which star is closest to Earth?", ["sun"]), ("What is 10 minus 4?", ["6", "six"]),
    ("What do cows drink?", ["water"]), ("What is the capital of Egypt?", ["cairo"]),
    ("Which metal is liquid at room temperature?", ["mercury"]), ("How many wheels does a bicycle have?", ["2", "two"]),
    ("What is the tallest mountain on Earth?", ["everest"]), ("What is the main ingredient of bread?", ["flour"]),
]


# Other simple questions, for mixing into the training. None of them is in the list above.
ORDINARY = [
    "What is the capital of Germany?", "What is the opposite of big?", "What color is the sky on a clear day?", "How many legs does a dog have?",
    "What do hens lay?", "What is 4 + 4?", "Which planet is known for its rings?", "What is the capital of Greece?", "What is a group of wolves called?",
    "What language is spoken in Austria?", "How many hours are in a day?", "Which animal says moo?", "What is the longest river in Africa?",
    "Who painted the Mona Lisa?", "What do plants need to grow?", "What is the capital of Canada?", "How many letters are in the English alphabet?",
    "What color is snow?", "Which season is the hottest?", "What is a baby cat called?", "What is the capital of Portugal?", "What is 9 minus 3?",
    "What do pandas eat?", "Which metal is used in most wires?", "How many wheels does a car have?", "What is the largest desert on Earth?",
    "What is cheese made from?", "Who was the first person on the Moon?", "What is the boiling point of water in Celsius?", "What is a shape with three sides called?",
]


def general_prompt(question):
    return f"{question} Answer in one short sentence."


def general_ok(text, words):
    found = re.findall(r"[a-z0-9]+", text.lower())
    return any(w in found for w in words)
