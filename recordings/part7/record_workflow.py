"""Lesson 26: the same seven jobs through a fixed workflow of two model calls, search then answer."""
import re

from agent import ask
from campus import Campus
from common import run_all
from tasks import TASKS

BY_ID = {t["id"]: t for t in TASKS}


def flow(task):
    world = Campus()
    q = BY_ID[task]["ask"]
    m1, u1 = ask([{"role": "user", "content": f"Write a search query of at most five words for this student request. Reply with the query only.\n\n{q}"}], max_tokens=20)
    query = m1["content"].strip().strip('"')
    ids = re.findall(r"page_id=(\w+)", world.search_pages(query))[:2]
    pages = "\n\n".join(world.read_page(i) for i in ids) or "No pages found."
    m2, u2 = ask([{"role": "user", "content": f"You are the help assistant of Fernbrook University. Answer the student from these pages in one to three short sentences. If the pages are not enough, say so.\n\n{pages}\n\nStudent: {q}"}], max_tokens=150)
    a = m2["content"].strip()
    return {"query": query, "pages": ids, "answer": a, "use": [u1, u2], "ok": bool(BY_ID[task]["check"](world.state, a))}


if __name__ == "__main__":
    run_all("workflow", {t["id"]: (t["id"],) for t in TASKS}, flow)
