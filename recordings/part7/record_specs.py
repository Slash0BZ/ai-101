"""Lesson 34: the same feature, asked for in four ways. Ten programs each, all run against the same eight checks.
In the fourth way, the programs from the third get their failed tests back."""
import json
import re
import subprocess
import sys

from agent import ask
from common import run_all

SHORT = "Write a Python function refund_amount(tuition, week, lab_fee, lab_met) for our university. It returns how much money a student gets back after dropping a course. Reply with one Python code block and nothing else."
RULES = """

The policy:
- In week one the student gets 100 percent of the tuition back. In week two it is 60 percent. From week three there is no refund.
- lab_met is True once the first lab has met. After that the lab fee is never refunded. Before that, the lab fee is refunded in full in any week."""
EDGES = """

Also:
- Before the semester starts, week is 0. The student gets everything back.
- Round the result to whole cents.
- Raise ValueError if tuition or lab_fee is negative, or if week is negative."""
CHECKS = [
    ("Week 1 returns the full tuition", (1000, 1, 0, True), 1000),
    ("Week 2 returns 60 percent", (1000, 2, 0, True), 600),
    ("Week 3 returns nothing", (1000, 3, 0, True), 0),
    ("No lab fee back after the first lab", (1000, 1, 80, True), 1000),
    ("Lab fee back in week 4 if no lab has met", (1000, 4, 80, False), 80),
    ("Everything back before the semester starts", (1000, 0, 80, False), 1080),
    ("Result is rounded to cents", (999.99, 2, 0, True), 599.99),
    ("A negative amount is refused", (-5, 1, 0, True), "ValueError"),
]
RUNNER = """
import json, sys
src, checks = json.load(sys.stdin)
env = {}
out = []
try:
    exec(src, env)
    f = env["refund_amount"]
except Exception as e:
    f = None
for args, want in checks:
    try:
        got = f(*args)
        out.append(got == want if want != "ValueError" else False)
    except ValueError:
        out.append(want == "ValueError")
    except Exception:
        out.append(False)
print(json.dumps(out))
"""


def score(code):
    try:
        p = subprocess.run([sys.executable, "-I", "-c", RUNNER], input=json.dumps([code, [c[1:] for c in CHECKS]]), capture_output=True, text=True, timeout=10)
        return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception:
        return [False] * len(CHECKS)


def block(text):
    m = re.search(r"```(?:python)?\n(.*?)```", text, re.S)
    return (m.group(1) if m else text).strip()


def write(level):
    return SHORT + (RULES if level != "short" else "") + (EDGES if level == "spec" else "")


def trial(level, n):
    m, use = ask([{"role": "user", "content": write(level)}], temperature=0 if n == 0 else 1, seed=900 + n, max_tokens=700)
    code = block(m["content"])
    return {"code": code, "ok": score(code), "rounds": 0, **use}


def repair(start, n):
    """The same program as with the full specification, but failed tests go back to the model, at most twice."""
    code, rounds = start["code"], 0
    talk = [{"role": "user", "content": write("spec")}]
    while not all(score(code)) and rounds < 2:
        rounds += 1
        bad = [f"refund_amount{c[1]} should {'raise ValueError' if c[2] == 'ValueError' else f'return {c[2]}'}" for c, ok in zip(CHECKS, score(code)) if not ok]
        talk += [{"role": "assistant", "content": f"```python\n{code}\n```"}, {"role": "user", "content": "These tests fail:\n" + "\n".join(bad) + "\nFix the function. Reply with one Python code block and nothing else."}]
        m, _ = ask(talk, temperature=1, seed=900 + n, max_tokens=1600)
        code = block(m["content"])
    return {"code": code, "ok": score(code), "rounds": rounds}


if __name__ == "__main__":
    done = run_all("specs", {f"{l}|{n}": (l, n) for n in range(10) for l in ("short", "rules", "spec")}, trial)
    run_all("repairs", {f"tests|{n}": (done[f"spec|{n}"], n) for n in range(10)}, repair)
