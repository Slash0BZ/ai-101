"""Lesson 18: three sizes of model sort 60 messages, and how sure each one is.

Run once per model: PORT=... python lesson18_cascade.py 1b
"""
import math

from llm import Store, log, post, sys
from sorting import DESKS, SEEN, UNSEEN, prompt

MORE = [
    ("Where do I find my final exam schedule?", "Registrar"),
    ("My grade for HIST 120 is wrong on my transcript.", "Registrar"),
    ("I was fined for a late library book. Is that right?", "Money"),
    ("I can't connect my laptop to the network in Hale Library.", "IT"),
    ("My roommate plays loud music at 3 am.", "Housing"),
    ("I burned my hand in the lab.", "Health"),
    ("What are the opening hours of the pool?", "Campus"),
    ("How long does a refund take to arrive?", "Money"),
    ("Can I take a class at another university this summer?", "Registrar"),
    ("The heating in my room does not work.", "Housing"),
    ("I got an email asking for my password. Is it real?", "IT"),
    ("I've been crying every day since the break and I'm failing two classes.", "Health"),
    ("Where can I park a motorcycle?", "Campus"),
    ("Is there a fee for changing my meal plan?", "Money"),
    ("I lost my student card. How do I get a new one?", "Campus"),
    ("Can I move to a single room next semester?", "Housing"),
    ("The course page will not load my homework file.", "IT"),
    ("Do I need permission to take six courses?", "Registrar"),
    ("I think I have food poisoning from the Commons.", "Health"),
    ("The vending machine took my two dollars. Can I get them back?", "Money"),
    ("Does the Commons have gluten-free food?", "Campus"),
    ("I need to take a semester off.", "Registrar"),
    ("There are ants in my room.", "Housing"),
    ("My email says my mailbox is full.", "IT"),
    ("I had a panic attack during the midterm and left early.", "Health"),
    ("How much does it cost to print in color?", "Money"),
    ("When is the last day to sign up for spring classes?", "Registrar"),
    ("Can I paint the walls of my room?", "Housing"),
    ("Where is the lost and found?", "Campus"),
    ("I can't sign in to the student portal to pay my bill.", "IT"),
    ("Why is my tuition higher than last year?", "Money"),
    ("I need a letter that says I am a full-time student.", "Registrar"),
    ("The elevator in the student union is stuck again.", "Campus"),
    ("My knee hurts after soccer. Who can look at it?", "Health"),
    ("How do I end my housing contract early?", "Housing"),
    ("My phone broke, so I can't get the sign-in code.", "IT"),
]
ALL = SEEN + UNSEEN + MORE
GRAMMAR = "root ::= " + " | ".join(f'"{d}"' for d in DESKS)


def sure(text):
    """Share of probability on each desk, read from the first token of the answer."""
    p = f"<start_of_turn>user\n{prompt(text, rules=True, examples=True, fmt=True)}<end_of_turn>\n<start_of_turn>model\n"
    r = post("/completion", {"prompt": p, "n_predict": 1, "temperature": 0, "n_probs": 60, "cache_prompt": True})
    top = {x["token"].strip(): math.exp(x["logprob"]) for x in reversed(r["completion_probabilities"][0]["top_logprobs"])}
    got = {d: max((p for t, p in top.items() if t and d.startswith(t)), default=0) for d in DESKS}
    total = sum(got.values()) or 1
    return {d: v / total for d, v in got.items()}


if __name__ == "__main__":
    store = Store(f"cascade-{sys.argv[1]}")
    right = 0
    for text, want in ALL:
        p = store.get(text, lambda: sure(text))
        best = max(p, key=p.get)
        right += best == want
        if best != want:
            log(f"{p[best]:.2f} {best:9} not {want:9} {text}")
    log(sys.argv[1], right, "of", len(ALL))
