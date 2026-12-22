"""Lesson 17: send every page, or send a list of titles and let the model open what it needs."""
import json
import sys
from pathlib import Path

from llm import Store, chat, log, tokens, user

sys.path.append(str(Path(__file__).parent.parent))
from corpus import DOCS  # noqa: E402

store = Store("load")
PAGES = {d[0]: d for d in DOCS if d[0] != "refund24"}
QUESTIONS = [
    ("lab", "I dropped my lab course in week 1, after the first lab. Do I get the lab fee back?"),
    ("dorm", "Can I keep a cat in my room?"),
    ("night", "Can I study in the library at 2 am during finals?"),
    ("aid", "If I drop to 9 credits in week 3, what happens to my visa and my aid?"),
    ("print", "How much is a color page?"),
    ("gym", "When does the gym open?"),
]
full = "\n\n".join(f"# {t}\n{x}" for _, t, _, x in PAGES.values())
index = "\n".join(f"- {k}: {t}" for k, (_, t, _, _) in PAGES.items())
TOOLS = [{"type": "function", "function": {"name": "open_page", "description": "Read one help page of Fernbrook University.",
          "parameters": {"type": "object", "properties": {"page": {"type": "string", "enum": list(PAGES)}}, "required": ["page"]}}}]
KW = {"chat_template_kwargs": {"enable_thinking": False}, "max_tokens": 160}
RULE = "Answer from the help pages of Fernbrook University, in at most two sentences. If the pages do not say, say so."
if __name__ == "__main__":
    store.data["size"] = {"full": tokens(full), "index": tokens(index), "pages": {k: tokens(d[3]) for k, d in PAGES.items()}}
    log(store.data["size"])
    for qid, q in QUESTIONS:
        a = store.get(f"full|{qid}", lambda: chat([{"role": "system", "content": f"{RULE}\n\n{full}"}, *user(q)], **KW))
        log("\n##", q, "\nALL  ", a["usage"]["prompt_tokens"], a["choices"][0]["message"]["content"])

        def loop():
            messages = [{"role": "system", "content": f"{RULE}\nOpen the pages you need first. The pages are:\n{index}"}, *user(q)]
            used, opened = 0, []
            for _ in range(5):
                r = chat(messages, tools=TOOLS, **KW)
                m = r["choices"][0]["message"]
                used += r["usage"]["prompt_tokens"]
                messages.append(m)
                if not m.get("tool_calls"):
                    return {"text": m["content"], "opened": opened, "sent": used, "last": r["usage"]["prompt_tokens"]}
                for c in m["tool_calls"]:
                    page = llm_args(c).get("page")
                    opened.append(page)
                    messages.append({"role": "tool", "tool_call_id": c["id"], "content": PAGES[page][3] if page in PAGES else "No such page."})
            return {"text": None, "opened": opened, "sent": used, "last": 0}

        def llm_args(c):
            return json.loads(c["function"]["arguments"])

        b = store.get(f"index|{qid}", loop)
        log("INDEX", b["sent"], b["last"], b["opened"], b["text"])
