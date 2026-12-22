"""Lesson 17: what survives when a long conversation is shortened, in four ways."""
from llm import Store, log, say, tokens, user

store = Store("compact")
# Qwen3.5 thinks before it answers unless told not to.
KW = {"chat_template_kwargs": {"enable_thinking": False}}
SYSTEM = "You help Maya, a student at Fernbrook University, plan her semester. Reply in one or two short sentences."
MAYA = [
    "Hi! I'm planning next semester. I need between 12 and 15 credits.",
    "I work at the bakery on Fridays, so no classes on Fridays please.",
    "I was thinking of CHEM 201. It's 4 credits, Tuesday and Thursday mornings.",
    "Hmm, I asked the registrar about CHEM 201 and they said no, because I haven't taken MATH 240.",
    "So let's take MATH 240 first. 4 credits, Monday and Wednesday at 9 am.",
    "And BIO 110, also 4 credits, Tuesday and Thursday at 11 am.",
    "What's a good way to remember the difference between mitosis and meiosis?",
    "Nice. Is ART 150 any fun, do you think?",
    "OK add ART 150. It's 3 credits, Wednesday at 2 pm.",
    "My book budget is 180 dollars, by the way. The BIO 110 book is 95.",
    "Oh wait, I misread the page. BIO 110 meets at 1 pm, not at 11 am.",
    "What should I eat before an early class?",
    "Can you wish me luck for my dentist appointment?",
    "Thanks! Back later.",
]
QUESTIONS = [
    ("friday", "Can I take a class on Fridays?", "No. She works on Fridays."),
    ("chem", "Should I sign up for CHEM 201 after all?", "No. The registrar refused, because MATH 240 has to come first."),
    ("time", "What time is my BIO 110 class?", "At 1 pm. She corrected the 11 am."),
    ("credits", "How many credits do I have so far?", "11: MATH 240, BIO 110 and ART 150."),
    ("books", "How much of my book budget is left after the BIO 110 book?", "85 dollars."),
    ("art", "When does ART 150 meet?", "Wednesday at 2 pm."),
]
PLAIN = "Summarize this conversation in at most 60 words."
NOTES = (
    "Another assistant will continue this conversation and will see only your notes. Write them in at most 90 words. "
    "Keep: what Maya wants, her limits, every decision with its numbers and times, corrections (the latest value only), "
    "and what was tried and refused, with the reason. Leave out small talk."
)


def talk():
    messages = [{"role": "system", "content": SYSTEM}]
    for u in MAYA:
        messages.append({"role": "user", "content": u})
        messages.append({"role": "assistant", "content": say(messages, max_tokens=80, **KW)})
    return messages[1:]


if __name__ == "__main__":
    chat = store.get("chat", talk)
    script = "\n".join(f"{'Maya' if m['role'] == 'user' else 'Assistant'}: {m['content']}" for m in chat)
    log(script)
    plain = store.get("plain", lambda: say(user(f"{PLAIN}\n\n{script}"), max_tokens=160, **KW))
    notes = store.get("notes", lambda: say(user(f"{NOTES}\n\n{script}"), max_tokens=220, **KW))
    log("\nPLAIN:", plain, "\n\nNOTES:", notes)
    VERSIONS = {
        "full": chat,
        "recent": chat[-6:],
        "plain": [{"role": "user", "content": f"Summary of our conversation so far: {plain}"}, {"role": "assistant", "content": "Thanks, I have read it."}],
        "notes": [{"role": "user", "content": f"Notes from our conversation so far:\n{notes}"}, {"role": "assistant", "content": "Thanks, I have read them."}],
    }
    for v, past in VERSIONS.items():
        n = store.get(f"tokens|{v}", lambda: sum(tokens(m["content"]) + 5 for m in past))
        log(f"\n## {v}: {n} tokens")
        for qid, q, truth in QUESTIONS:
            a = store.get(f"{v}|{qid}", lambda: say([{"role": "system", "content": SYSTEM}, *past, {"role": "user", "content": q}], max_tokens=80, **KW))
            log(f"{q} [{truth}]\n   ->", a)
