"""Lesson 15: one big prompt against a chain of small ones, on the same five comments."""
from llm import Store, chat, log, user

store = Store("chain")
COMMENTS = """1. The Commons closes at 11 and my lab ends at 11:15, so I go to bed hungry every Tuesday.
2. Best salad bar of any school I have visited!
3. Why does the vegan line only open on weekdays? I eat on weekends too.
4. I paid for 14 meals, used 9, and the other 5 just vanished on Sunday.
5. The new coffee machine is great, but please get rid of the plastic lids."""
GOAL = (
    "Read these comments about the dining hall. Find the complaints, leave out the praise, "
    "merge complaints about the same thing, choose the one that costs students the most money, "
    "and write a reply to that student in Spanish of at most 25 words that does not promise anything."
)
STEPS = [
    "List only the complaints in these comments, one short line each. Leave out praise.\n\n{input}",
    "Here are complaints from students about a dining hall.\n\n{input}\n\nWhich one costs the student the most money? Reply with that line only.",
    "A student has this complaint about the dining hall:\n\n{input}\n\nWrite a reply in English of at most 25 words. Be kind. Do not promise anything. Reply with the text only.",
    "Translate this into Spanish. Reply with the translation only.\n\n{input}",
]


def ask(p, i, t):
    r = chat(user(p), temperature=t, seed=i, max_tokens=300)
    return {"text": r["choices"][0]["message"]["content"].strip(), "tok": r["usage"]}


if __name__ == "__main__":
    for i in range(5):
        one = store.get(f"one|{i}", lambda i=i: ask(f"{GOAL}\n\n{COMMENTS}", i, 0.8))
        log("\n### ONE", i, "\n", one["text"])
        x = COMMENTS
        for n, s in enumerate(STEPS):
            r = store.get(f"chain|{i}|{n}", lambda s=s, x=x, i=i: ask(s.format(input=x), i, 0.8))
            x = r["text"]
            log(f"--- step {n + 1}:", x)
