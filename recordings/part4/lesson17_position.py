"""Lesson 17: does it matter where in the text a fact sits? One long list, one question per run.

Every question about a list shares the same prefix, so the server reads each list only once.
"""
import random

from llm import Store, log, say, tokens, user

store = Store("position")
FIRST = "Ana Ben Cleo Dan Eva Finn Gita Hugo Iris Jay Kara Leo Mina Noor Omar Pia Quinn Rosa Sam Tess Uma Vic Wen Yara Zoe".split()
LAST = "Abbott Bloom Castro Dietz Engel Fuchs Grant Hayes Ito Jensen Klein Lopez Moreau Novak Olsen Park Reyes Singh Torres Vance".split()
BUILDINGS = ["Hale", "Mill", "Orchard", "Birch"]


def make(n, seed):
    r = random.Random(seed)
    names = r.sample([f"{a} {b}" for a in FIRST for b in LAST], n)
    return [(who, f"{r.choice(BUILDINGS)} {r.randint(100, 499)}") for who in names]


SPOTS = 10
for n in (50, 150, 450):
    hits = [0] * SPOTS
    for seed in (1, 2):
        people = make(n, seed)
        text = "\n".join(f"The office of {w} is {o}." for w, o in people)
        store.get(f"tokens|{n}|{seed}", lambda: tokens(text))
        for spot in range(SPOTS):
            for j in range(3):
                i = min(n - 1, int((spot + (j + 0.5) / 3) * n / SPOTS))
                who, office = people[i]
                a = store.get(f"{n}|{seed}|{i}", lambda: {"i": i, "want": office, "got": say(
                    user(f"{text}\n\nWhere is the office of {who}? Answer with the building and room only."), max_tokens=12)})
                hits[spot] += office.lower() in a["got"].lower()
    log(n, "right of 6 by position:", hits)
