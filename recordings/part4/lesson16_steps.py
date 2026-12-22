"""Lesson 16: constrained decoding one token at a time, with the choices the schema rules out."""
import regex

from llm import Store, log, post

store = Store("steps")
MESSAGE = "hi its priya, student 4417. i wanna get out of chem 201 before it ruins my gpa lol"
PROMPT = (
    "<start_of_turn>user\nTurn this message into JSON with the student number, the action and the course.\n\n"
    f"Message: {MESSAGE}<end_of_turn>\n<start_of_turn>model\n"
)
SHAPE = regex.compile(r'\{\n  "student": \d{1,6},\n  "action": "(add|drop|swap)",\n  "course": "[A-Z]{3,4} \d{3}"\n\}')


def allowed(text):
    return SHAPE.fullmatch(text, partial=True) is not None


def run():
    ids = post("/tokenize", {"content": PROMPT, "add_special": True, "parse_special": True})["tokens"]
    text, steps = "", []
    while not SHAPE.fullmatch(text) and len(steps) < 70:
        r = post("/completion", {"prompt": ids, "n_predict": 1, "temperature": 0, "n_probs": 400, "cache_prompt": True})
        top = r["completion_probabilities"][0]["top_logprobs"]
        rows = [{"t": x["token"], "p": 2.718281828 ** x["logprob"], "ok": bool(x["token"]) and allowed(text + x["token"]), "id": x["id"]} for x in top]
        good = next(x for x in rows if x["ok"])
        steps.append({"before": text, "top": rows[:6], "pick": good, "rank": rows.index(good)})
        log(repr(text), "->", repr(good["t"]), "rank", rows.index(good), [(x["t"], round(x["p"], 3), x["ok"]) for x in rows[:4]])
        text += good["t"]
        ids.append(good["id"])
    return {"steps": steps, "text": text}


if __name__ == "__main__":
    log(store.get("run", run)["text"])
