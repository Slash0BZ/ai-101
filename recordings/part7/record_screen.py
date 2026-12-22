"""Lesson 31: where would the model click? From a picture of the page, from its accessibility tree and from its HTML."""
import base64
import json
import re

from agent import ask
from common import OUT, run_all

SCREEN = json.loads((OUT / "screen.json").read_text())
PICTURE = base64.b64encode((OUT.parent.parent.parent / "src/data/part7/portal.png").read_bytes()).decode()
WIDTH, HEIGHT = 1024, 620
ASKS = {
    "drop": ("Drop World History.", 9), "grades": ("Open the page with my grades.", 2), "bell": ("Show me my notifications.", 5),
    "text": ("Send me a text when a seat opens.", 14), "email": ("Stop the deadline emails.", 13), "few": ("Drop the course with the fewest credits.", 10),
    "box": ("Click where I can type a section number.", 11), "time": ("Drop the class that meets Tuesday and Thursday at 9:00.", 7),
}


def trial(view, a, n):
    want, ref = ASKS[a]
    kw = dict(temperature=0 if n == 0 else 1, seed=1300 + n, max_tokens=60)
    if view == "picture":
        content = [{"type": "image_url", "image_url": {"url": f"data:image/png;base64,{PICTURE}"}},
                   {"type": "text", "text": f"The user says: \"{want}\" Which single element should be clicked? Reply only with JSON: {{\"box_2d\": [y1, x1, y2, x2], \"label\": \"...\"}}"}]
        m, use = ask([{"role": "user", "content": content}], **kw)
        box = [int(x) for x in re.findall(r"\d+", m["content"].split("box_2d")[-1])[1 if "2d" in m["content"].split("box_2d")[-1][:4] else 0:][:4]]
        if len(box) < 4:
            return {"text": m["content"], "ok": False, "at": None, **use}
        y, x = (box[0] + box[2]) / 2 / 1000 * HEIGHT, (box[1] + box[3]) / 2 / 1000 * WIDTH
        b = SCREEN["boxes"][ref - 1]
        hit = b["x"] <= x <= b["x"] + b["w"] and b["y"] <= y <= b["y"] + b["h"]
        return {"text": m["content"], "ok": hit, "at": [round(x), round(y)], **use}
    if view == "tree":
        m, use = ask([{"role": "user", "content": f"This is a web page. Elements that can be used have a number in brackets.\n\n{SCREEN['tree']}\n\nThe user says: \"{want}\" Which single element should be clicked? Reply only with its number."}], **kw)
        got = re.findall(r"\d+", m["content"])
        return {"text": m["content"], "ok": bool(got) and int(got[0]) == ref, "ref": int(got[0]) if got else None, **use}
    _, use = ask([{"role": "user", "content": SCREEN["html"]}], max_tokens=1)
    return {"ok": None, **use}


if __name__ == "__main__":
    jobs = {f"{v}|{a}|{n}": (v, a, n) for v in ("tree", "picture") for a in ASKS for n in range(5)}
    run_all("clicks", {**jobs, "html|size|0": ("html", "drop", 0)}, trial)
