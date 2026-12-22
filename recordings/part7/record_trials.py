"""Lessons 26 and 33: seven jobs, ten times each, checked against the campus records."""
from agent import run
from campus import Campus, TOOLS
from common import run_all
from tasks import TASKS

BY_ID = {t["id"]: t for t in TASKS}


def trial(task, n):
    world = Campus()
    # The first run is at temperature 0, the others at 1.
    r = run(BY_ID[task]["ask"], world, TOOLS, temperature=0 if n == 0 else 1, seed=100 + n)
    return {**r, "ok": bool(BY_ID[task]["check"](world.state, r["answer"])), "courses": world.state["courses"], "sent": world.state["sent"]}


if __name__ == "__main__":
    run_all("trials", {f"{t['id']}|{n}": (t["id"], n) for n in range(10) for t in TASKS}, trial)
