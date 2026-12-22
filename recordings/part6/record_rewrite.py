"""Lesson 24. Follow-up questions, searched as typed and after the model has rewritten them."""

import json
from pathlib import Path

from ask import ask
from find import IDS, order

C = [
    ("weekend", "When does Hale Library close on weekdays?", "At midnight from Monday to Thursday.", "And on Saturday?", "lib-hours"),
    ("where", "What does error FB-2041 mean?", "Your account is not linked to a phone, so a reset message cannot be sent.", "Where do I go for that?", "fb2041"),
    ("money", "Can I still leave a class in week 2?", "Yes. You can drop it until the end of the second week and it will not show on your record.", "Do I get all of it back?", "refund26"),
    ("cat", "Can a friend stay in my room for the weekend?", "Yes, for up to three nights in a month. Register your guest with the front desk.", "What about a cat?", "pets"),
    ("freshman", "How much does it cost to park on campus?", "A student permit costs 120 dollars for a semester.", "Can I get one in my first year?", "permit"),
    ("how", "Can I get more time on my exams because of my dyslexia?", "Yes. The Access Office arranges extra time.", "How early do they need to know?", "extratime"),
]
rows = []
for cid, u1, m1, u2, gold in C:
    r = ask(f"A student is chatting with a university help assistant.\n\nStudent: {u1}\nAssistant: {m1}\nStudent: {u2}\n\nRewrite the student's last message as one full question that makes sense without the rest of the chat. Reply with the question only.", max=50)
    g = IDS.index(gold)
    a, b = order(u2), order(r["text"])
    rows.append({"id": cid, "u1": u1, "m1": m1, "u2": u2, "new": r["text"], "gold": g, "before": {"rank": a.index(g) + 1, "top": a[:3]}, "after": {"rank": b.index(g) + 1, "top": b[:3]}})
    print(u2, "->", r["text"], rows[-1]["before"]["rank"], rows[-1]["after"]["rank"], flush=True)
json.dump(rows, open(Path(__file__).parent.parent.parent / "src" / "data" / "part6" / "rewrite.json", "w"), ensure_ascii=False, indent=1)
