"""Talk to a local llama-server, and keep every answer so that a run can be resumed."""
import json
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PORT = os.environ.get("PORT", "8101")
OUT = Path(__file__).parent.parent / "out" / "part4"
OUT.mkdir(parents=True, exist_ok=True)


def post(path, body):
    req = urllib.request.Request(
        f"http://127.0.0.1:{PORT}{path}", json.dumps(body).encode(), {"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def chat(messages, **kw):
    """One reply. Returns the whole response, with timings and token counts."""
    kw.setdefault("temperature", 0)
    kw.setdefault("max_tokens", 200)
    return post("/v1/chat/completions", {"messages": messages, **kw})


def say(messages, **kw):
    return chat(messages, **kw)["choices"][0]["message"]["content"].strip()


def user(text):
    return [{"role": "user", "content": text}]


def tokens(text):
    return len(post("/tokenize", {"content": text})["tokens"])


class Store:
    """A JSON file of finished runs, by key."""

    def __init__(self, name):
        self.path = OUT / f"{name}.json"
        self.data = json.loads(self.path.read_text()) if self.path.exists() else {}

    def get(self, key, make):
        if key not in self.data:
            self.data[key] = make()
            self.save()
        return self.data[key]

    def save(self):
        self.path.write_text(json.dumps(self.data, ensure_ascii=False, indent=1))

    def fill(self, jobs, at_once=4):
        """Run {key: function} several at a time. The server needs as many slots."""
        jobs = {k: f for k, f in jobs.items() if k not in self.data}
        with ThreadPoolExecutor(at_once) as pool:
            for k, f in {k: pool.submit(f) for k, f in jobs.items()}.items():
                self.data[k] = f.result()
                self.save()


def parse_json(text):
    try:
        return json.loads(text)
    except ValueError:
        return None


def first(pattern, text):
    m = re.search(pattern, text, re.I)
    return m.group(1) if m else None


def log(*a):
    print(*a, flush=True)


__all__ = ["OUT", "Store", "chat", "first", "log", "parse_json", "post", "say", "sys", "tokens", "user"]
