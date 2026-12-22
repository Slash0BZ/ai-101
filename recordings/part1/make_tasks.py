"""Write the 80 questions for lesson 4 and their right answers."""
import json
import random
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from corpus import DOCS  # noqa: E402

PAGES = {doc[0]: doc[3] for doc in DOCS}
GROUPS = ["Courses", "Money", "Library", "Accounts", "Housing", "Health"]

SORT = [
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
]

# The words that show a right answer. Any one of them is enough.
FIND = [
    ("library", "What time does the library close on Wednesday?", ["midnight", "12 am"]),
    ("library", "Which entrance is used late at night during finals?", ["mill street"]),
    ("library", "When does the science reading room close on Friday?", ["6 pm", "6:00"]),
    ("library", "What time does the library close on Sunday?", ["8 pm"]),
    ("it", "How long must a new password be?", ["fourteen", "14"]),
    ("it", "I see error FB-2014. What should I do?", ["sign in again", "signing in again", "sign back in", "log in again", "signing back in"]),
    ("it", "I see error FB-2041. What should I do?", ["it desk"]),
    ("dining", "Until when can I change my meal plan?", ["third week"]),
    ("dining", "When do dining dollars expire?", ["may"]),
    ("dining", "Do unused meals roll over to next week?", ["no", "not"]),
    ("parking", "How long do I have to appeal a ticket?", ["fourteen", "14"]),
    ("parking", "I'm a first-year living on campus. Can I buy a permit?", ["no", "cannot"]),
    ("parking", "Do I need a permit to park on Saturday?", ["no", "free"]),
    ("print", "How much does a color page cost?", ["40 cents", "$0.40"]),
    ("print", "I sent a print job five hours ago. Is it still there?", ["no", "deleted"]),
    ("health", "Can I get a note for an exam I missed yesterday if I come in today?", ["no", "only if"]),
    ("exams", "How early must I ask to move one of three exams on one day?", ["ten days", "10 days"]),
    ("exams", "How much notice does the Access Office need?", ["four weeks", "4 weeks"]),
    ("housing", "May I keep a hamster in my room?", ["no", "not"]),
    ("housing", "When do quiet hours start on Saturday?", ["midnight"]),
]

KNOW = [
    ("What is the capital of Burkina Faso?", ["ouagadougou"]),
    ("Which element has the symbol W?", ["tungsten"]),
    ("Who wrote the novel Things Fall Apart?", ["achebe"]),
    ("In what year did the Berlin Wall fall?", ["1989"]),
    ("What is the longest river in Asia?", ["yangtze"]),
    ("Who painted The Night Watch?", ["rembrandt"]),
    ("What port does HTTPS use by default?", ["443"]),
    ("What is the capital of Mongolia?", ["ulaanbaatar", "ulan bator"]),
    ("Which planet has the moon Titan?", ["saturn"]),
    ("Who proved Fermat's Last Theorem?", ["wiles"]),
    ("What is the currency of Vietnam?", ["dong", "đồng"]),
    ("Which country was formerly called Ceylon?", ["sri lanka"]),
    ("Who composed The Rite of Spring?", ["stravinsky"]),
    ("What is the smallest prime number greater than 90?", ["97"]),
    ("In what year did the Titanic sink?", ["1912"]),
    ("Who invented the World Wide Web?", ["berners"]),
    ("What is the capital of Kazakhstan?", ["astana", "nur-sultan"]),
    ("Which language has the most native speakers?", ["mandarin", "chinese"]),
    ("Who was the first woman to win a Nobel Prize?", ["curie"]),
    ("What does the S in HTTPS stand for?", ["secure"]),
]

RULES = (
    "Refund rules: in week 1 a student gets back 100 percent of tuition. In week 2 it is 60 percent. "
    "From week 3 there is no refund. A lab fee is refunded in full only if the first lab has not met yet. "
    "A late fee of 25 dollars is taken off the refund if the student has an unpaid library fine."
)


def rule_questions():
    random.seed(4)
    for i in range(20):
        week = [1, 2, 2, 1, 3, 2, 2, 1, 2, 4][i % 10]
        tuition = random.choice([400, 650, 850, 900, 1150, 1250, 1400, 1700])
        lab = random.choice([40, 60, 75])
        met = random.random() < 0.5
        fine = random.random() < 0.5
        back = tuition * {1: 1, 2: 0.6}.get(week, 0) + (0 if met else lab)
        if fine and back > 0:
            back -= 25
        question = (
            f"{RULES}\n\nA student leaves a course in week {week}. They paid {tuition} dollars of tuition "
            f"and a {lab} dollar lab fee. The first lab {'has already met' if met else 'has not met yet'}. "
            f"They {'have an unpaid library fine' if fine else 'have no library fines'}.\n\n"
            "How many dollars do they get back in total? Work it out in a few short steps, "
            "then finish with a line that says 'Answer:' and the number."
        )
        yield question, round(back)


def main():
    jobs, answers = [], {}

    def add(kind, i, prompt, longest, answer):
        jobs.append({"id": f"{kind}|{i}", "turns": [{"u": prompt}], "max": longest})
        answers[f"{kind}|{i}"] = answer

    for i, (message, group) in enumerate(SORT):
        prompt = (
            f"Sort this student message into one of these groups: {', '.join(GROUPS)}.\n\n"
            f"Message: {message}\n\nReply with the group name only."
        )
        add("sort", i, prompt, 8, group)
    for i, (page, question, words) in enumerate(FIND):
        prompt = f"Page:\n{PAGES[page]}\n\nQuestion: {question}\n\nAnswer from the page in one short sentence."
        add("find", i, prompt, 60, words)
    for i, (question, answer) in enumerate(rule_questions()):
        add("rule", i, question, 360, answer)
    for i, (question, words) in enumerate(KNOW):
        add("know", i, f"{question} Answer in one short sentence.", 40, words)

    # The same messages again, with the group "Accounts" renamed to "Login".
    renamed = [
        {**job, "turns": [{"u": job["turns"][0]["u"].replace("Library, Accounts, Housing", "Library, Login, Housing")}]}
        for job in jobs if job["id"].startswith("sort")
    ]
    (HERE / "jobs/lesson4-rename.json").write_text(json.dumps(renamed, ensure_ascii=False, indent=1))
    (HERE / "jobs/lesson4.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))
    (HERE / "jobs/lesson4-answers.json").write_text(json.dumps(answers, ensure_ascii=False, indent=1))


main()
