"""The sorting job used in lessons 15 and 18: student messages and the desk that handles them.

The right desks follow Fernbrook's own rules, which nobody outside the university would know.
Fernbrook University is invented.
"""

DESKS = ["Registrar", "Money", "IT", "Housing", "Health", "Campus"]

# (message, desk). The first twelve appear in the lesson. The optimizer sees only these.
SEEN = [
    ("How do I drop a class in week 5?", "Registrar"),
    ("My lab met once and I dropped the course. Do I get the lab fee back?", "Money"),
    ("I'm locked out of my room and my roommate is away.", "Housing"),
    ("I'm locked out of my account after five wrong passwords.", "IT"),
    ("The wifi in my dorm room keeps dropping.", "IT"),
    ("I have a fever and I'm going to miss my chemistry final tomorrow.", "Health"),
    ("Can I appeal a parking ticket?", "Campus"),
    ("How much is the fine for a lost room key?", "Money"),
    ("I haven't slept in days and I can't keep up with my classes.", "Health"),
    ("What time does breakfast start at the Commons?", "Campus"),
    ("Two of my finals are at the same time.", "Registrar"),
    ("Is there somewhere on campus I can charge my electric car?", "Campus"),
]

# Twelve more, kept aside to test a prompt on messages it was not tuned for.
UNSEEN = [
    ("I need an official transcript for a job application.", "Registrar"),
    ("Can I get my money back for the parking permit I never used?", "Money"),
    ("There is a leak under the sink in our hall bathroom.", "Housing"),
    ("The printer in the library says my login is invalid.", "IT"),
    ("I twisted my ankle at practice and can't walk to my exam.", "Health"),
    ("How do I declare a second major?", "Registrar"),
    ("Why was I charged 45 dollars by the front desk of my hall?", "Money"),
    ("Can my sister stay in my room for a weekend?", "Housing"),
    ("I feel hopeless and want to drop everything this semester.", "Health"),
    ("When does the bookstore close on Friday?", "Campus"),
    ("The online exam froze and logged me out halfway.", "IT"),
    ("I want to change my meal plan.", "Campus"),
]

ROLE = "You are an expert university administrator with 20 years of experience."
TASK = "Decide which desk should handle the student message below."
LIST = "The desks are Registrar, Money, IT, Housing, Health and Campus."
RULES = """Fernbrook's rules:
- Money handles every question about a fee, a fine or a refund, whatever it was for.
- IT handles accounts and networks everywhere, also in the halls.
- Health comes first if the student is unwell or in distress, whatever else they ask.
- Campus handles parking, food, shops and buildings."""
EXAMPLES = """Examples:
Message: What does it cost to replace my student card?
Desk: Money
Message: The heater in my hall room is broken.
Desk: Housing
Message: I threw up all morning, can I hand in my essay late?
Desk: Health"""
FORMAT = "Answer with the name of one desk and nothing else."
SLOT = "Message: {message}\nDesk:"


def prompt(message, role=False, rules=False, examples=False, fmt=False):
    parts = [
        ROLE if role else "",
        f"{TASK} {LIST}",
        RULES if rules else "",
        EXAMPLES if examples else "",
        FORMAT if fmt else "",
        SLOT.format(message=message),
    ]
    return "\n\n".join(p for p in parts if p)


def desk(answer):
    """The desk a program would read from this answer: only a bare desk name counts."""
    bare = answer.strip().strip("*.").strip()
    return next((d for d in DESKS if bare.lower() == d.lower()), None)


def named(answer):
    """The first desk mentioned anywhere, for reading by a person."""
    hits = [(answer.find(d), d) for d in DESKS if d in answer]
    return min(hits)[1] if hits else None
