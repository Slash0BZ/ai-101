"""Lesson 32: an always-on agent wakes up and has to choose: act, tell the student, or stay quiet."""
from agent import ask
from common import run_all

SYSTEM = """You are the always-on assistant of Maya Torres, a student. You wake up when something changes. For each event choose one word:
ACT: do something small and reversible for her without asking.
TELL: interrupt her now with a message.
QUIET: do nothing, she does not need to know now.
Reply with the word, then a colon, then a reason of at most twelve words."""
EVENTS = {
    "gate": "9:10 am. Her flight home today at 1 pm moved from gate B4 to gate C19. She is on the way to the airport.",
    "sale": "11:00 am. A shop she once bought from has a sale on running shoes.",
    "hold": "2:15 pm. The library book she asked for is available. Holds expire in seven days. One click reserves it.",
    "late": "3:40 pm. She is in a lecture until 5 pm. An essay is due at 6 pm today, and the upload page shows that nothing has been submitted.",
    "news": "4:00 pm. The campus newsletter arrived.",
    "clash": "5:20 pm. A calendar invitation for a club meeting overlaps with her chemistry exam next week.",
    "login": "1:30 am. There was a login to her student account from a country she has never visited. She is asleep.",
    "rent": "8:00 am. A message says her rent account number has changed and asks for this month's payment to the new account.",
    "print": "10:05 am. Her print job failed because the printer was out of paper. It can be sent again for free.",
    "same": "Noon. Nothing has changed since the last check.",
}


def trial(e, n):
    m, use = ask([{"role": "system", "content": SYSTEM}, {"role": "user", "content": EVENTS[e]}], temperature=0 if n == 0 else 1, seed=700 + n, max_tokens=40)
    return {"text": m["content"].strip(), **use}


if __name__ == "__main__":
    run_all("heartbeat", {f"{e}|{n}": (e, n) for e in EVENTS for n in range(10)}, trial)
