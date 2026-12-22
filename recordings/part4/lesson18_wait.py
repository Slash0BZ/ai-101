"""Lesson 18: how long until the first token, for longer and longer texts, new and already read."""
from llm import Store, chat, log, user

store = Store("wait")
WORDS = "The registrar keeps a record of every course, and each record lists the room, the teacher and the hours. "
for n in (10, 25, 50, 100, 200):
    text = f"File {n}. " + WORDS * n
    for state in ("new", "read"):
        r = store.get(f"{n}|{state}", lambda: chat(user(f"{text}\n\nReply with a short poem about records."), max_tokens=40)["timings"])
        log(n, state, "read", r["prompt_n"], "reused", r["cache_n"], "wait", round(r["prompt_ms"]), "ms, writes", round(r["predicted_per_second"], 1), "a second")
