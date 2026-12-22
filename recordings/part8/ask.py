"""Send a list of prompts to a running llama-server, eight at a time. Finished jobs are skipped.

Usage: python ask.py jobs/teacher-write.json out.json [port]
A job is {"id", "turns": [{"u": "user text"}], "t"?, "max"?}.
"""
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

jobs_path, out_path = Path(sys.argv[1]), Path(sys.argv[2])
port = sys.argv[3] if len(sys.argv) > 3 else "8080"
out = json.loads(out_path.read_text()) if out_path.exists() else {}


def ask(job):
    body = {
        "messages": [{"role": "user", "content": job["turns"][-1]["u"]}],
        "temperature": job.get("t", 0), "max_tokens": job.get("max", 120), "seed": 1000, "cache_prompt": True,
    }
    request = urllib.request.Request(
        f"http://127.0.0.1:{port}/v1/chat/completions", json.dumps(body).encode(), {"Content-Type": "application/json"}
    )
    reply = json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(request))
    out[job["id"]] = {"text": [reply["choices"][0]["message"]["content"].strip()]}


todo = [j for j in json.loads(jobs_path.read_text()) if not out.get(j["id"], {}).get("text")]
with ThreadPoolExecutor(8) as pool:
    for i, _ in enumerate(pool.map(ask, todo)):
        if i % 8 == 7:
            out_path.write_text(json.dumps(out, ensure_ascii=False))
out_path.write_text(json.dumps(out, ensure_ascii=False))
print(len(out), "jobs saved to", out_path)
