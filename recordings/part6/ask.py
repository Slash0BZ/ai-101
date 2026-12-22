"""Talk to serve.mjs. Every answer is saved, so a script that is run again only asks what is new."""

import hashlib, json, urllib.request
from pathlib import Path

OUT = Path(__file__).parent.parent / "out" / "part6"
OUT.mkdir(parents=True, exist_ok=True)
SAVED = OUT / "answers.jsonl"
known = {}
if SAVED.exists():
    for line in SAVED.read_text().splitlines():
        r = json.loads(line)
        known[r["key"]] = r


def ask(turns, **options):
    """turns is a string, or a list of {"u": ...} and {"m": ...} that ends with the user."""
    if isinstance(turns, str):
        turns = [{"u": turns}]
    body = {"turns": turns, **options}
    key = hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest()
    if key not in known:
        request = urllib.request.Request("http://127.0.0.1:8126", json.dumps(body).encode())
        known[key] = {"key": key, **json.load(urllib.request.urlopen(request, timeout=600))}
        with SAVED.open("a") as f:
            f.write(json.dumps(known[key], ensure_ascii=False) + "\n")
    return known[key]
