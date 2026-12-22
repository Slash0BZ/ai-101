"""Lesson 25. Eight chats with one student, what two kinds of memory keep, and what the model answers with each."""

import json
from pathlib import Path

from ask import ask

OUT = Path(__file__).parent.parent / "out" / "part6"
CHATS = [
    ("Sep 3", "Hi, I'm Maya. I'm in my first year and my major is computer science. I'm taking 14 credits.", "Welcome to Fernbrook, Maya! 14 credits is a full load. Let me know if you need help with anything."),
    ("Sep 20", "Where can I eat on campus? I'm allergic to peanuts.", "The Commons has a kitchen without nuts or gluten. You can also meet the campus dietitian."),
    ("Oct 10", "I left one of my classes today, so I'm down to 11 credits. Does that affect my dorm room?", "No, your room stays yours. Check with the aid office if you receive financial aid."),
    ("Nov 5", "I have a dentist appointment on Thursday at 3. Can I get back for a lab at 4?", "The shuttle takes about 20 minutes, so it should work if the appointment ends by 3:30."),
    ("Nov 28", "My roommate's parents are getting divorced and she cries every night. How can I help her?", "Listening helps a lot. You can also tell her that counseling is free and that the first visit is within two days."),
    ("Jan 12", "I'm thinking about changing my major. Maybe biology, maybe nursing. What would I have to do?", "You need the approval of the new department. Biology and nursing both start with BI 101."),
    ("Feb 2", "It's official, I changed to biology today! And I'm taking 15 credits now.", "Congratulations! Your new department will send you a list of required courses."),
    ("Mar 9", "What should I bring to the career fair? And please keep your answers to one sentence from now on.", "Bring copies of your resume and a short introduction of yourself."),
]
ROLE = "You are the help assistant for Fernbrook University, chatting with a student."
PROBES = [("credits", "How many credits am I taking right now?"), ("major", "What's my major?"), ("food", "The Commons has pad thai tonight. Should I get it?"), ("fair", "What should I wear to an interview?")]


def talk(memory, q, **k):
    note = f"\n\nWhat you remember about this student from earlier chats:\n{memory}" if memory else ""
    return ask(f"{ROLE} Reply with one to three short sentences.{note}\n\nStudent: {q}", max=110, **k)["text"]


def extract(chat, **k):
    r = ask(f"Below is a chat between a student and a help assistant. Write down what the assistant should remember about the student for later chats. Write one short fact per line, starting with '- '. If there is nothing, write NONE.\n\n{chat}", max=110, **k)["text"]
    return [l.strip("-* ").strip() for l in r.splitlines() if l.strip().startswith(("-", "*"))]


def main():
    notes, profile, steps = [], "- (empty)", []
    for date, u, m in CHATS:
        chat = f"Date: {date}\nStudent: {u}\nAssistant: {m}"
        new = extract(chat)
        notes += [f"[{date}] {x}" for x in new]
        profile = ask(f"""You keep a short profile of a student for a help assistant. Update it after the latest chat.
Rules: one short fact per line, starting with '- '. Replace a fact when the student says it has changed. Do not turn a plan into a fact. Leave out single appointments and anything private about other people. Reply with the profile only.

Current profile:
{profile}

Latest chat:
{chat}""", max=170)["text"]
        step = {"date": date, "u": u, "m": m, "notes": list(notes), "new": len(new), "profile": [l.strip("-* ").strip() for l in profile.splitlines() if l.strip()], "answers": {}}
        for pid, q in PROBES:
            step["answers"][pid] = {"none": talk("", q), "notes": talk("\n".join("- " + n for n in notes), q), "profile": talk(profile, q)}
        steps.append(step)
        print(f"\n== {date}\n new {notes[-len(new):] if new else []}\n profile {step['profile']}", *(f"\n  {k}: {v}" for k, v in step["answers"].items()), flush=True)
    json.dump({"probes": PROBES, "steps": steps}, open(OUT / "memory.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
