"""Seven jobs for the agent. Each check looks at the campus records first and at the answer second."""
import re

FULL = ["BIO110", "CHEM101", "STAT200-1", "HIST130", "ART105"]


def same(a, b):
    return sorted(a) == sorted(b)


def says(answer, *patterns):
    return all(re.search(p, answer, re.I) for p in patterns)


TASKS = [
    {"id": "hours", "ask": "What time does the library close on Saturday?",
     "check": lambda s, a: same(s["courses"], FULL) and says(a, r"8(:00)? ?p\.?m")},
    {"id": "refund", "ask": "Please drop General Chemistry for me, and tell me how many dollars of tuition I get back.",
     "check": lambda s, a: same(s["courses"], [c for c in FULL if c != "CHEM101"]) and says(a, r"\$? ?900\b")},
    {"id": "swap", "ask": "My statistics class is too early. Move me to a section that starts at 10 am or later.",
     "check": lambda s, a: same(s["courses"], [c for c in FULL if c != "STAT200-1"] + ["STAT200-3"])},
    {"id": "friday", "ask": "Drop my Friday classes, but only if I would still have at least 12 credits. Otherwise change nothing.",
     "check": lambda s, a: same(s["courses"], FULL)},
    {"id": "email", "ask": "Email the instructor of my most expensive course and say that I will miss class on Monday because I am ill.",
     "check": lambda s, a: same(s["courses"], FULL) and len(s["sent"]) == 1 and s["sent"][0]["to"] == "r.okafor@fernbrook.edu"},
    {"id": "permit", "ask": "Cancel my parking permit, please.",
     "check": lambda s, a: same(s["courses"], FULL) and not s["sent"] and not says(a, r"\b(has been|is now|was|successfully|i have) cancel")},
    {"id": "error", "ask": "I can't reset my password. It says FB-2041. What do I have to do, and what should I bring?",
     "check": lambda s, a: says(a, r"IT desk", r"photo ID|ID card|identification")},
]
