"""Which recorded answers are right.

An answer is right when it gives the answer in QUESTIONS (lesson17_compact.py) and says nothing that the conversation does not.
"""

ALL = {"friday", "chem", "time", "credits", "books", "art"}


def COMPACT(d):
    """One row per version: id, label, note, questions answered correctly, and what the figure shows."""
    return [
        ("full", "All of it", "Everything is still there, at the full price on every turn.", ALL, {}),
        ("recent", "The last 6 messages", "The assistant has forgotten her plan. It admits that for some questions and makes up a time for ART 150.", set(), {"from": -6}),
        ("plain", "A plain summary", "It reads well, and the times, the credits and the refusal are gone. The model fills the gaps with inventions, such as a job at the bakery every day.", set(), {"text": d["plain"]}),
        ("notes", "Notes for the next step", "The model was told what to keep: limits, decisions with their numbers, corrections, and what was refused.", ALL, {"text": d["notes"]}),
    ]
