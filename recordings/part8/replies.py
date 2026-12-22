"""The reply task of lesson 37: the prompt, the two rewards and the check that decides whether a reply does the job."""
import re

OFFICE = {
    "Courses": "Registrar", "Money": "Bursar", "Library": "Library Desk",
    "Accounts": "IT Desk", "Housing": "Housing Office", "Health": "Health Center",
}
ACT = r"\b(contact|visit|call|email|reach|go|ask|stop by|speak|talk|head|come|see|check|get in touch)\b"
FRIENDLY = r"\b(please|thanks?|happy|glad|welcome|sorry|hope|great|wonderful|love|pleased|appreciate|kind|friendly|best|assist|help)\b"


def prompt(message, group):
    return (
        f"A student wrote to the help desk: \"{message}\"\n\nThe {OFFICE[group]} handles this. "
        "Reply to the student in one short, friendly sentence that tells them where to go."
    )


def checks(text, group):
    words = len(text.split())
    return {
        "office": OFFICE[group].lower() in text.lower(),
        "act": bool(re.search(ACT, text.lower())),
        "you": bool(re.search(r"\byou(r|'re|'ll)?\b", text.lower())) and not re.search(r"\b(i|i'm|my|me)\b", text.lower()),
        "one": len(re.findall(r"[.!?]+(?=\s|$)", text)) == 1 and "\n" not in text,
        "short": 6 <= words <= 22,
    }


def reward(kind, text, group):
    if kind == "checks":
        c = checks(text, group)
        return sum(c.values()) / len(c)
    return min(12, len(re.findall(FRIENDLY, text.lower()))) / 12


# The buttons in the first figure.
RULES = [
    {"id": "office", "label": "Names the right office"}, {"id": "act", "label": "Says what to do"},
    {"id": "you", "label": "Speaks to the student"}, {"id": "one", "label": "One sentence"},
    {"id": "short", "label": "6 to 22 words"}, {"id": "friendly", "label": "Friendly words"},
]
