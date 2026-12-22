"""Lesson 16: a tool call from start to finish, and what the model says for each kind of tool result."""
import json

from llm import Store, chat, log

store = Store("tools")
NOTHINK = {"chat_template_kwargs": {"enable_thinking": False}}
SYSTEM = {"role": "system", "content": "You are the course assistant of Fernbrook University. Keep answers to one or two sentences."}


def tool(name, about, **props):
    return {"type": "function", "function": {"name": name, "description": about, "parameters": {
        "type": "object", "properties": props, "required": list(props)}}}


COURSE = {"type": "string", "description": "Course code, such as MATH 240"}
TOOLS = [
    tool("find_seats", "Look up how many seats are free in a course this semester.", course=COURSE),
    tool("enroll", "Enroll the signed-in student in a course.", course=COURSE),
]
ASK = "Is there still a seat in BIO 110?"
RESULTS = {
    "seats": {"course": "BIO 110", "seats": 3},
    "full": {"course": "BIO 110", "seats": 0, "waitlist": 12},
    "error": {"error": "The registration system timed out."},
    "empty": {},
    "wrong": {"course": "BIO 101", "seats": 3},
}


def turn(messages, tools=TOOLS, **kw):
    r = chat(messages, max_tokens=250, **({"tools": tools} if tools else {}), **NOTHINK, **kw)
    return {"message": r["choices"][0]["message"], "usage": r["usage"], "ms": r["timings"]["predicted_ms"] + r["timings"]["prompt_ms"]}


if __name__ == "__main__":
    messages = [SYSTEM, {"role": "user", "content": ASK}]
    log("no tools:", store.get("none", lambda: turn(messages, None))["message"]["content"])
    call = store.get("call", lambda: turn(messages))
    log(json.dumps(call, indent=1))
    for name, result in RESULTS.items():
        for i in range(3):
            full = [*messages, call["message"], {"role": "tool", "tool_call_id": call["message"]["tool_calls"][0]["id"], "content": json.dumps(result)}]
            r = store.get(f"result|{name}|{i}", lambda i=i: turn(full, temperature=0 if i == 0 else 0.8, seed=i))
            log(name, "->", r["message"].get("content"), r["message"].get("tool_calls"))
    for name, ask in {
        "three": "Which of these still have seats: BIO 110, CHEM 201, ART 150?",
        "depends": "If BIO 110 has a seat, enroll me.",
        "vague": "Put me in the biology class.",
        "many": "Enroll me in BIO 110, CHEM 201, ART 150, MATH 240, PHYS 101, HIST 120 and MUS 101.",
    }.items():
        r = store.get(f"ask|{name}", lambda ask=ask: turn([SYSTEM, {"role": "user", "content": ask}]))
        log(name, "->", r["message"].get("content"), [c["function"] for c in r["message"].get("tool_calls") or []])
