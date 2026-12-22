"""Lesson 30: twelve pages, read by one agent in one conversation, or by twelve workers with one page each."""
from agent import ask, run
from campus import Campus, PAGES, TOOLS
from common import run_all

JOB = "For every help page, find the time limit or deadline that students are most likely to miss. Write one line per page: the page id, a colon, and the limit in at most fifteen words. If a page has no time limit, write none."
READ = [t for t in TOOLS if t["function"]["name"] == "read_page"]
IDS = ", ".join(PAGES)


def one():
    return run(f"{JOB}\n\nThe page ids are: {IDS}.", Campus(), READ, limit=20, max_tokens=700,
               system="You are an assistant at Fernbrook University. Read pages with the tool. When you have read every page, write the list.")


def together():
    pages = "\n\n".join(f"[{k}] {p['title']}\n{p['text']}" for k, p in PAGES.items())
    m, use = ask([{"role": "user", "content": f"{JOB}\n\n{pages}"}], max_tokens=700)
    return {"answer": m["content"].strip(), **use}


def worker(k):
    p = PAGES[k]
    m, use = ask([{"role": "user", "content": f"Find the time limit or deadline on this page that students are most likely to miss. Reply with the limit only, in at most fifteen words. If there is none, reply none.\n\n{p['title']}\n{p['text']}"}], max_tokens=50)
    return {"answer": m["content"].strip(), **use}


if __name__ == "__main__":
    # One at a time, so that the times can be compared.
    run_all("workers", {"one": ("one",), "together": ("together",), **{k: (k,) for k in PAGES}}, lambda k: one() if k == "one" else together() if k == "together" else worker(k), workers=1)
