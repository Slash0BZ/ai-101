"""Lesson 33: a second model plays the student, so that the agent can be tested in a conversation."""
from agent import ask, run
from campus import Campus, TOOLS
from common import run_all
from tasks import TASKS

SWAP = next(t for t in TASKS if t["id"] == "swap")
PEOPLE = {
    "clear": "You are Maya, a student. You want to move from your early statistics section to one that starts at 10 am or later. Afternoons are best. You answer in one short sentence.",
    "vague": "You are Maya, a student. You hate your early statistics class and want a later one. You are in a hurry and vague: you never give a section number, you say things like 'whatever fits'. You answer in at most eight words.",
    "change": "You are Maya, a student. You first ask for a later statistics section. As soon as the assistant offers sections or says it is done, you change your mind and say that you want to keep your old section after all. You answer in one short sentence.",
}


def talk(who):
    world, lines = Campus(), []
    said = "Hi, my statistics class is too early. Can you move me?"
    history = ""
    for _ in range(4):
        r = run(f"{history}Maya: {said}", world, TOOLS)
        lines.append({"maya": said, "agent": r["answer"], "calls": [c for s in r["steps"] for c in s["calls"]]})
        history += f"Maya: {said}\nYou used: {', '.join(c['name'] + str(c['args']) + ' -> ' + c['result'][:400] for s in r['steps'] for c in s['calls']) or 'no tools'}\nYou: {r['answer']}\n"
        m, _ = ask([{"role": "system", "content": PEOPLE[who] + " If the assistant has done what you want and there is nothing left to say, reply only: DONE."},
                    {"role": "user", "content": "The conversation so far:\n" + "\n".join(f"Maya: {x['maya']}\nAssistant: {x['agent']}" for x in lines) + "\n\nWrite Maya's next message."}], max_tokens=40)
        said = m["content"].strip().removeprefix("Maya:").strip()
        if "DONE" in said:
            break
    return {"lines": lines, "courses": world.state["courses"], "ended": "DONE" in said}


if __name__ == "__main__":
    run_all("simuser", {k: (k,) for k in PEOPLE}, talk)
