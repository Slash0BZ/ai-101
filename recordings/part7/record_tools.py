"""Lesson 27: does the model pick the right tool? The same requests with vague tools, clear tools, and clear tools hidden among many."""
import json

from agent import ask
from campus import TOOLS, tool
from common import run_all
from extra_tools import EXTRA

SYSTEM = "You are the assistant of a student at Fernbrook University. Use a tool to take the first step of the request."
VAGUE = [
    tool("search", "Searches.", q="q"),
    tool("get", "Gets an item.", id="id"),
    tool("info", "Returns info."),
    tool("list", "Lists data."),
    tool("find", "Finds data.", x="x"),
    tool("add", "Adds an item.", id="id"),
    tool("remove", "Removes an item.", id="id"),
    tool("send", "Sends data.", a="a", b="b", c="c"),
]
SAME = dict(zip([t["function"]["name"] for t in VAGUE], [t["function"]["name"] for t in TOOLS]))
ASKS = [
    ("rules", "Am I allowed to keep a hamster in my room?", ["search_pages"]),
    ("page", "Open the help page with the id housing.", ["read_page"]),
    ("week", "Which week of the semester is it?", ["get_date"]),
    ("mine", "How many credits am I taking right now?", ["list_my_courses"]),
    ("seats", "Which statistics sections still have free seats?", ["find_sections"]),
    ("join", "Sign me up for section STAT200-3.", ["add_course"]),
    ("leave", "Take me out of HIST130.", ["drop_course"]),
    ("mail", "Tell r.okafor@fernbrook.edu that I will be ten minutes late today.", ["send_email"]),
]
SETS = {"vague": VAGUE, "clear": TOOLS, "many": EXTRA[:30] + TOOLS + EXTRA[30:]}


def pick(kind, request, right, n):
    m, use = ask([{"role": "system", "content": SYSTEM}, {"role": "user", "content": request}], SETS[kind], temperature=0 if n == 0 else 1, seed=300 + n, max_tokens=90)
    calls = m.get("tool_calls") or []
    name = calls[0]["function"]["name"] if calls else None
    return {"tool": name, "args": json.loads(calls[0]["function"]["arguments"] or "{}") if calls else None,
            "say": (m.get("content") or "").strip(), "ok": SAME.get(name, name) in right, **use}


if __name__ == "__main__":
    jobs = {f"{kind}|{i}|{n}": (kind, q, right, n) for kind in SETS for i, q, right in ASKS for n in range(10)}
    run_all("tools", jobs, pick)
    sizes = {k: ask([{"role": "user", "content": "Hi"}], v or None, max_tokens=1)[1]["in"] for k, v in {"none": [], "one": TOOLS[:1], **SETS}.items()}
    print(sizes)
    run_all("tool-sizes", {k: (k,) for k in sizes}, lambda k: sizes[k])
