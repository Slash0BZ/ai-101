"""Lesson 15: let a model rewrite the prompt. Gemma 3 12B edits the rules, Gemma 3 4B does the sorting.

Run two servers: PORT for the 4B model and EDITOR_PORT for the 12B one.
Only the SEEN messages are shown to the editor. The UNSEEN ones are scored but never shown.
"""
import os

import llm
from llm import Store, log, say, user
from sorting import DESKS, FORMAT, LIST, SEEN, SLOT, TASK, UNSEEN, desk

store = Store("optimize")
SORTER, EDITOR = llm.PORT, os.environ.get("EDITOR_PORT", "8102")


def run(rules, cases):
    out = []
    for text, want in cases:
        p = "\n\n".join(x for x in [f"{TASK} {LIST}", rules, FORMAT, SLOT.format(message=text)] if x)
        a = store.get(f"sort|{rules}|{text}", lambda p=p: say(user(p), max_tokens=12))
        out.append((text, want, desk(a)))
    return out


def score(rows):
    return sum(w == g for _, w, g in rows)


rules, history = "", []
best = run(rules, SEEN)
history.append({"rules": rules, "seen": score(best), "unseen": score(run(rules, UNSEEN)), "kept": True})
log(history[-1])
for step in range(1, 9):
    wrong = "\n".join(f"- \"{t}\" was sent to {g or 'no desk'}. It belongs to {w}." for t, w, g in best if w != g)
    if not wrong:
        break
    ask = (
        "A small model sorts student messages to a desk: " + ", ".join(DESKS) + ".\n\n"
        f"Its current rules:\n{rules or '(none)'}\n\nIt made these mistakes:\n{wrong}\n\n"
        "Rewrite the rules so that it gets these right and does not break the others. "
        "Write general rules about kinds of messages. Do not quote the messages. "
        "Write at most six short lines, each starting with a dash. Reply with the rules only."
    )
    def edit(ask=ask, step=step):
        llm.PORT = EDITOR
        try:
            return say(user(ask), temperature=0.7, seed=step, max_tokens=220)
        finally:
            llm.PORT = SORTER
    new = store.get(f"edit|{step}", edit)
    rows = run(new, SEEN)
    kept = score(rows) > score(best)
    history.append({"rules": new, "seen": score(rows), "unseen": score(run(new, UNSEEN)), "kept": kept})
    log(step, history[-1])
    if kept:
        rules, best = new, rows
store.data["history"] = history
store.get("done", lambda: True)
