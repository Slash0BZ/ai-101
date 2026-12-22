"""Lesson 24. The model turns questions into SQL for a small, invented student database."""

import json, random, re, sqlite3
from pathlib import Path

from ask import ask

DATA = Path(__file__).parent.parent.parent / "src" / "data" / "part6"
SCHEMA = """CREATE TABLE students (id INTEGER, name TEXT, major TEXT, start_term TEXT);
CREATE TABLE courses (code TEXT, title TEXT, dept TEXT, credits INTEGER);
CREATE TABLE enrollments (student_id INTEGER, course_code TEXT, term TEXT, status TEXT, grade TEXT);"""
NOTES = """Notes on the data:
- term looks like '2026FA' or '2026SP'. The current term is '2026FA'.
- enrollments.status is 'E' (enrolled), 'W' (withdrawn) or 'L' (on the waiting list).
- enrollments.grade is a letter, A to F, and is empty until the course is over. For averages A is 4, B is 3, C is 2, D is 1 and F is 0.
- students.major is a department code, such as 'CS' or 'MATH'."""

random.seed(7)
db = sqlite3.connect(":memory:")
db.executescript(SCHEMA)
COURSES = [("CS 110", "Introduction to Programming", "CS", 4), ("CS 201", "Computer Organization", "CS", 4), ("CS 210", "Data Structures", "CS", 4), ("DS 210", "Statistics for Data Science", "DS", 3), ("MA 120", "Calculus", "MATH", 4), ("MA 210", "Linear Algebra", "MATH", 3), ("BI 101", "Cell Biology", "BIO", 4), ("EN 105", "Academic Writing", "ENG", 3)]
db.executemany("INSERT INTO courses VALUES (?,?,?,?)", COURSES)
names = "Maya Leo Ines Omar Priya Jonas Aiko Sam Lucia Ravi Nora Theo Zoe Malik Eva Hugo Lina Ben Amara Felix".split()
last = "Reyes Park Okafor Silva Novak Haddad".split()
for i in range(120):
    start = random.choice(["2024FA", "2025FA", "2026FA"])
    db.execute("INSERT INTO students VALUES (?,?,?,?)", (i + 1, f"{names[i % 20]} {last[i // 20]}", random.choices(["CS", "DS", "MATH", "BIO", "ENG"], [40, 25, 12, 25, 18])[0], start))
    terms = [t for t in ("2024FA", "2025SP", "2025FA", "2026SP", "2026FA") if t >= start]
    for t in terms:
        for c in random.sample(COURSES, random.randint(2, 4)):
            status = random.choices("EWL", [78, 13, 9 if t == "2026FA" else 0])[0]
            grade = random.choices("ABCDF", [30, 34, 20, 9, 7])[0] if t != "2026FA" and status == "E" else None
            db.execute("INSERT INTO enrollments VALUES (?,?,?,?,?)", (i + 1, c[0], t, status, grade))

NOW = "term='2026FA'"
Q = [
    ("now", "How many students are taking CS 210 this term?", f"SELECT COUNT(DISTINCT student_id) FROM enrollments WHERE course_code='CS 210' AND {NOW} AND status='E'"),
    ("titles", "Which courses are worth 3 credits?", "SELECT title FROM courses WHERE credits=3"),
    ("withdraw", "Which course had the most withdrawals last spring?", "SELECT course_code FROM enrollments WHERE term='2026SP' AND status='W' GROUP BY 1 ORDER BY COUNT(*) DESC LIMIT 1"),
    ("majors", "How many computer science majors do we have?", "SELECT COUNT(*) FROM students WHERE major='CS'"),
    ("gpa", "What is the average grade in CS 110?", "SELECT AVG(CASE grade WHEN 'A' THEN 4 WHEN 'B' THEN 3 WHEN 'C' THEN 2 WHEN 'D' THEN 1 WHEN 'F' THEN 0 END) FROM enrollments WHERE course_code='CS 110' AND grade IS NOT NULL"),
    ("nomath", "How many students have never been enrolled in a math course?", "SELECT COUNT(*) FROM students WHERE id NOT IN (SELECT student_id FROM enrollments e JOIN courses c ON c.code=e.course_code WHERE c.dept='MATH' AND e.status='E')"),
    ("wait", "Which course has the longest waiting list right now?", f"SELECT course_code FROM enrollments WHERE {NOW} AND status='L' GROUP BY 1 ORDER BY COUNT(*) DESC LIMIT 1"),
    ("load", "How many students are taking fewer than 12 credits this term?", f"SELECT COUNT(*) FROM (SELECT s.id, COALESCE(SUM(c.credits),0) AS n FROM students s LEFT JOIN enrollments e ON e.student_id=s.id AND e.{NOW} AND e.status='E' LEFT JOIN courses c ON c.code=e.course_code GROUP BY s.id) WHERE n < 12"),
    ("new", "How many students started this fall?", "SELECT COUNT(*) FROM students WHERE start_term='2026FA'"),
    ("fail", "What share of finished CS 210 enrollments ended in a D or an F?", "SELECT 1.0*SUM(grade IN ('D','F'))/COUNT(*) FROM enrollments WHERE course_code='CS 210' AND grade IS NOT NULL"),
]


def run(sql):
    try:
        cur = db.execute(sql)
        return {"cols": [c[0] for c in cur.description], "rows": [[round(x, 3) if isinstance(x, float) else x for x in r] for r in cur.fetchmany(6)]}
    except Exception as e:
        return {"error": str(e)}


rows = []
for qid, q, gold in Q:
    row = {"id": qid, "q": q, "gold": run(gold)}
    for name, extra in (("schema", ""), ("notes", "\n\n" + NOTES)):
        r = ask(f"You write SQLite queries for a university database.\n\n{SCHEMA}{extra}\n\nQuestion: {q}\n\nReply with one SQL query and nothing else.", max=260)
        sql = re.sub(r"^```\w*\n?|```$", "", r["text"]).strip()
        row[name] = {"sql": sql, "result": run(sql)}
    rows.append(row)
    print(f"\n== {q}\n  gold {row['gold']}")
    for name in ("schema", "notes"):
        print(f"  {name}: {' '.join(row[name]['sql'].split())}\n     {row[name]['result']}", flush=True)
json.dump({"schema": SCHEMA, "notes": NOTES, "rows": rows, "sample": {t: run(f"SELECT * FROM {t} LIMIT 4") for t in ("students", "courses", "enrollments")}}, open(Path(__file__).parent.parent / "out" / "part6" / "sql.json", "w"), ensure_ascii=False, indent=1)
