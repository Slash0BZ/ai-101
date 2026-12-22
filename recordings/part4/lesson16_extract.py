"""Lesson 16: the same messages turned into JSON in four ways, six runs each at temperature 1.

`python lesson16_extract.py -12b` repeats only the last way, for a server with the 12B model.
"""
import json
import re
import sys

from llm import Store, log, parse_json, say, user

SIZE = sys.argv[1] if __name__ == "__main__" and len(sys.argv) > 1 else ""
store = Store(f"extract{SIZE}")
MESSAGES = {
    "swap": ("hi its priya, student 4417. i wanna get out of chem 201 before it ruins my gpa lol. if theres a seat in bio 110 put me there instead thx",
             {"student": 4417, "action": "swap", "leave": "CHEM 201", "join": "BIO 110"}),
    "drop": ("Hello, I would like to leave ART 150. My student number is 9023. Kind regards, Tom",
             {"student": 9023, "action": "drop", "leave": "ART 150", "join": None}),
    "noid": ("Please add me to MATH 240, my advisor already said yes!",
             {"student": None, "action": "add", "leave": None, "join": "MATH 240"}),
}
KEYS = 'Use the keys "student" (a number), "action" ("add", "drop" or "swap"), "leave" (a course code) and "join" (a course code).'
S = {"type": "string"}
STRICT = {
    "type": "object",
    "properties": {"student": {"type": "integer"}, "action": {"enum": ["add", "drop", "swap"]}, "leave": S, "join": S},
    "required": ["student", "action", "leave", "join"],
    "additionalProperties": False,
}
NULLS = json.loads(json.dumps(STRICT))
NULLS["properties"].update(student={"type": ["integer", "null"]}, leave={"type": ["string", "null"]}, join={"type": ["string", "null"]})
MODES = {
    "ask": ("Turn this message into JSON with the student number, the action, the course to leave and the course to join.", None),
    "keys": (f"Turn this message into JSON. {KEYS}", None),
    "strict": (f"Turn this message into JSON. {KEYS}", STRICT),
    "nulls": (f"Turn this message into JSON. {KEYS} Use null for anything the message does not say.", NULLS),
}


if SIZE:
    MODES = {"nulls": MODES["nulls"]}


def unfence(a):
    """The JSON inside a Markdown code block, if there is one. Most apps do this first."""
    m = re.search(r"```(?:json)?\s*(.*?)```", a, re.S)
    return m.group(1) if m else a


def fits(o):
    """Does this parsed value have the four keys with the right types? Null is allowed."""
    ok = {"student": (int, type(None)), "action": (str,), "leave": (str, type(None)), "join": (str, type(None))}
    return isinstance(o, dict) and set(o) == set(ok) and all(isinstance(o[k], t) for k, t in ok.items()) and o["action"] in ("add", "drop", "swap")


def shape(schema):
    return {"response_format": {"type": "json_schema", "json_schema": {"name": "r", "strict": True, "schema": schema}}} if schema else {}


if __name__ == "__main__":
    store.fill({
        f"{mode}|{mid}|{i}": lambda ask=ask, text=text, i=i, kw=shape(schema): say(user(f"{ask}\n\nMessage: {text}"), temperature=1, seed=i, max_tokens=160, **kw)
        for mode, (ask, schema) in MODES.items() for mid, (text, _) in MESSAGES.items() for i in range(6)
    })
    for mode in MODES:
        for mid, (_, want) in MESSAGES.items():
            for i in range(6):
                a = store.data[f"{mode}|{mid}|{i}"]
                o = parse_json(unfence(a))
                log(mode, mid, "parses" if o is not None else "-", "fits" if fits(o) else "-", "right" if o == want else "-", a.replace("\n", "\\n")[:200])
