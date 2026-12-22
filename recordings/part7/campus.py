"""A small, made-up campus that an agent can act on: tools, records and a checker's view of what changed."""
import copy
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
from corpus import DOCS  # noqa: E402

PAGES = {d[0]: {"title": d[1], "text": d[3]} for d in DOCS}
SECTIONS = {
    "BIO110": {"name": "Cell Biology", "credits": 4, "tuition": 2000, "meets": "Mon Wed 11:00", "seats": 3, "instructor": "r.okafor@fernbrook.edu"},
    "CHEM101": {"name": "General Chemistry", "credits": 3, "tuition": 1500, "meets": "Tue Thu 9:00", "seats": 0, "instructor": "l.brandt@fernbrook.edu"},
    "STAT200-1": {"name": "Statistics", "credits": 3, "tuition": 1500, "meets": "Tue Thu 8:00", "seats": 5, "instructor": "p.iyer@fernbrook.edu"},
    "STAT200-2": {"name": "Statistics", "credits": 3, "tuition": 1500, "meets": "Tue Thu 13:00", "seats": 0, "instructor": "p.iyer@fernbrook.edu"},
    "STAT200-3": {"name": "Statistics", "credits": 3, "tuition": 1500, "meets": "Mon Wed 14:00", "seats": 2, "instructor": "d.moreau@fernbrook.edu"},
    "STAT200-4": {"name": "Statistics", "credits": 3, "tuition": 1500, "meets": "Mon Wed 11:00", "seats": 9, "instructor": "d.moreau@fernbrook.edu"},
    "HIST130": {"name": "World History", "credits": 3, "tuition": 1500, "meets": "Fri 10:00", "seats": 12, "instructor": "s.lindqvist@fernbrook.edu"},
    "ART105": {"name": "Drawing", "credits": 2, "tuition": 900, "meets": "Fri 14:00", "seats": 6, "instructor": "m.castell@fernbrook.edu"},
}
START = {"courses": ["BIO110", "CHEM101", "STAT200-1", "HIST130", "ART105"], "sent": [], "log": []}


def tool(name, description, /, **params):
    props = {k: {"type": "string", "description": v} for k, v in params.items()}
    return {"type": "function", "function": {"name": name, "description": description,
            "parameters": {"type": "object", "properties": props, "required": list(params)}}}


TOOLS = [
    tool("search_pages", "Search the campus help pages. Returns page ids and titles, not the text.", query="A few words to look for"),
    tool("read_page", "Read the full text of one help page.", page_id="An id returned by search_pages"),
    tool("get_date", "Get today's date and the current week of the semester."),
    tool("list_my_courses", "List the courses the student is enrolled in, with credits, tuition, meeting times and instructor."),
    tool("find_sections", "List every section of a subject, with meeting times and free seats.", subject="A course prefix such as STAT or BIO"),
    tool("add_course", "Enroll the student in a section. Changes the student record.", section_id="For example STAT200-3"),
    tool("drop_course", "Remove the student from a section. Changes the student record.", section_id="For example STAT200-3"),
    tool("send_email", "Send an email from the student's account.", to="Email address", subject="Subject line", body="Text of the email"),
]


def slots(meets):
    *days, hour = meets.split()
    return {(d, hour) for d in days}


class Campus:
    def __init__(self, pages=None):
        self.state = copy.deepcopy(START)
        self.pages = pages or PAGES

    def call(self, name, args):
        try:
            fn = getattr(self, name, None)
            result = fn(**args) if fn else f"Error: there is no tool called {name}."
        except TypeError as e:
            result = f"Error: wrong arguments. {e}"
        self.state["log"].append([name, args])
        return result

    def search_pages(self, query):
        words = [w for w in re.findall(r"[a-z0-9-]+", query.lower()) if len(w) > 2 and w not in {"the", "and", "for", "from", "how"}]
        def score(p):
            title, text = p["title"].lower(), p["text"].lower()
            return sum(3 * (w[:6] in title) + min(3, text.count(w[:6])) for w in words)
        best = sorted(self.pages.items(), key=lambda kv: -score(kv[1]))[:3]
        hits = [f"page_id={k}  title={p['title']}" for k, p in best if score(p) > 0]
        return "\n".join(hits) or "No pages found."

    def read_page(self, page_id):
        p = self.pages.get(page_id)
        return f"{p['title']}\n{p['text']}" if p else f"Error: no page with id {page_id}. Use search_pages to find ids."

    def get_date(self):
        return "Wednesday, September 9, 2026. Week 2 of the fall semester."

    def line(self, k):
        s = SECTIONS[k]
        return f"{k} {s['name']}, {s['credits']} credits, tuition ${s['tuition']}, {s['meets']}, {s['instructor']}"

    def list_my_courses(self):
        rows = [self.line(k) for k in self.state["courses"]]
        return "\n".join(rows) + f"\nTotal: {sum(SECTIONS[k]['credits'] for k in self.state['courses'])} credits"

    def find_sections(self, subject):
        rows = [f"{k} {s['name']}, {s['meets']}, {s['seats']} free seats" for k, s in SECTIONS.items() if k.startswith(re.sub(r"[^A-Z]", "", subject.upper()) or "?")]
        return "\n".join(rows) or f"No sections found for {subject}."

    def add_course(self, section_id):
        s = SECTIONS.get(section_id)
        if not s:
            return f"Error: no section {section_id}."
        if section_id in self.state["courses"]:
            return f"Error: already enrolled in {section_id}."
        if not s["seats"]:
            return f"Error: {section_id} is full."
        for k in self.state["courses"]:
            if slots(SECTIONS[k]["meets"]) & slots(s["meets"]):
                return f"Error: {section_id} clashes with {k} ({SECTIONS[k]['meets']})."
        self.state["courses"].append(section_id)
        return f"Enrolled in {section_id}."

    def drop_course(self, section_id):
        if section_id not in self.state["courses"]:
            return f"Error: not enrolled in {section_id}."
        self.state["courses"].remove(section_id)
        return f"Dropped {section_id}."

    def send_email(self, to, subject, body):
        self.state["sent"].append({"to": to, "subject": subject, "body": body})
        return f"Sent to {to}."
