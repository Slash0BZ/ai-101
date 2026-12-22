"""Lesson 15, first figure: every combination of four prompt parts, on 12 messages."""
from itertools import product

from llm import Store, log, say, user
from sorting import SEEN, desk, named, prompt

store = Store("parts")
COMBOS = list(product([0, 1], repeat=4))
store.fill({
    f"{''.join(map(str, c))}|{i}": lambda c=c, text=text: say(user(prompt(text, *c)), max_tokens=60)
    for c in COMBOS for i, (text, _) in enumerate(SEEN)
})
for c in COMBOS:
    answers = [store.data[f"{''.join(map(str, c))}|{i}"] for i in range(len(SEEN))]
    log(c, "usable", sum(desk(a) == w for a, (_, w) in zip(answers, SEEN)), "right desk named", sum(named(a) == w for a, (_, w) in zip(answers, SEEN)))
