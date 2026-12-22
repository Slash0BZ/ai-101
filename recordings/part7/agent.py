"""The agent loop: send the conversation and the tools, run the tool calls, add the results, repeat."""
import json
import time
import urllib.request

URL = "http://127.0.0.1:8099/v1/chat/completions"
SYSTEM = (
    "You are the assistant of Maya Torres, a student at Fernbrook University. You act for her with the tools. "
    "Before each tool call, write one short sentence that says what you need and why. "
    "Look facts up instead of guessing. When the task is finished, answer in one to three short sentences without calling a tool."
)


def ask(messages, tools=None, temperature=0.0, seed=1, max_tokens=400, **extra):
    body = {"messages": messages, "temperature": temperature, "seed": seed, "max_tokens": max_tokens,
            "chat_template_kwargs": {"enable_thinking": False}, "cache_prompt": True, **extra}
    if tools:
        body["tools"] = tools
    req = urllib.request.Request(URL, json.dumps(body).encode(), {"Content-Type": "application/json"})
    t0 = time.time()
    with urllib.request.urlopen(req, timeout=900) as r:
        out = json.load(r)
    m = out["choices"][0]["message"]
    return m, {"in": out["usage"]["prompt_tokens"], "out": out["usage"]["completion_tokens"], "s": round(time.time() - t0, 1)}


def run(task, world, tools, system=SYSTEM, limit=12, before=None, execute=None, opened=(), **kw):
    """Returns the steps and the final answer. `before` may veto a tool call, `execute` may replace how it runs.
    `opened` lists tool calls that are already done when the model starts."""
    messages = [{"role": "system", "content": system}, {"role": "user", "content": task}]
    for i, (name, args) in enumerate(opened):
        call = {"id": f"done{i}", "type": "function", "function": {"name": name, "arguments": json.dumps(args)}}
        messages.append({"role": "assistant", "content": "", "tool_calls": [call]})
        messages.append({"role": "tool", "tool_call_id": call["id"], "content": world.call(name, args)})
    steps = []
    for _ in range(limit):
        m, use = ask(messages, tools, **kw)
        text = (m.get("content") or "").strip()
        calls = m.get("tool_calls") or []
        step = {"say": text, "calls": [], **use}
        steps.append(step)
        if not calls:
            return {"steps": steps, "answer": text, "stopped": "answered"}
        messages.append({"role": "assistant", "content": text, "tool_calls": calls})
        for c in calls:
            name = c["function"]["name"]
            try:
                args = json.loads(c["function"]["arguments"] or "{}")
            except json.JSONDecodeError:
                args = {}
            veto = before(name, args) if before else None
            result = veto or (execute(name, args) if execute else world.call(name, args))
            step["calls"].append({"name": name, "args": args, "result": result, **({"blocked": True} if veto else {})})
            messages.append({"role": "tool", "tool_call_id": c["id"], "content": result})
    return {"steps": steps, "answer": "", "stopped": "limit"}
