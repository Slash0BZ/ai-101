"""Rules that decide whether a recorded answer is right. They fit these questions only."""
import json
import re
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path


# ---- Lesson 4: 80 help desk questions ----

# Questions whose right answer is "no". The model may say so in other words.
NO_QUESTIONS = {"find|9", "find|11", "find|12", "find|14", "find|15", "find|18"}
MEANS_NO = r"cannot|can't|not (allowed|permitted|carry|need|able)|don't|do not|deleted|free|only fish|no longer|won't|will not"


def plain(text):
    return text.lower().replace("**", "").replace("\u2019", "'")


def right_answer(job, text, answer):
    low = plain(text)
    if job.startswith("sort"):
        return low.strip().strip(".") == answer.lower()
    if job.startswith("rule"):
        numbers = re.findall(r"\d[\d,]*(?:\.\d+)?", low.rpartition("answer")[2])
        return bool(numbers) and abs(float(numbers[-1].replace(",", "")) - answer) < 0.51
    if job in NO_QUESTIONS:
        if re.match(r"\W*yes\b", low):
            return False
        return bool(re.match(r"\W*no\b", low) or re.search(MEANS_NO, low))
    return any(re.search(r"\b" + re.escape(word), low) for word in answer)


# ---- Lesson 5: ten small skills ----


def code_in(text):
    block = re.search(r"```(?:\w+)?\n(.*?)(```|$)", text, re.S)
    return block[1] if block else text


def check_sql(text):
    db = sqlite3.connect(":memory:")
    db.executescript(
        """
        create table students(id integer, name text);
        create table loans(id integer, student_id integer, book text, due_date text);
        insert into students values (1,'Zoe'), (2,'Adam'), (3,'Mia'), (4,'Ben');
        insert into loans values (1,1,'a','x'), (2,1,'b','x'), (3,1,'c','x'), (4,2,'a','x'), (5,2,'d','x'),
            (6,2,'e','x'), (7,2,'f','x'), (8,3,'a','x'), (9,3,'b','x');
        """
    )
    try:
        return [row[0] for row in db.execute(code_in(text).strip().rstrip(";"))] == ["Adam", "Zoe"]
    except sqlite3.Error:
        return False


ROMAN = {1: "I", 4: "IV", 9: "IX", 14: "XIV", 40: "XL", 90: "XC", 400: "CD", 944: "CMXLIV", 1994: "MCMXCIV", 2026: "MMXXVI", 3999: "MMMCMXCIX"}


def check_roman(text):
    """Runs the model's code, so it refuses anything that imports or opens files."""
    code = code_in(text)
    if re.search(r"\b(import|open|exec|eval)\b|__", code):
        raise ValueError(f"Read this code by hand before running it:\n{code}")
    test = f"\nfor n, r in {ROMAN!r}.items():\n    assert to_roman(n) == r\n"
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder, "answer.py")
        path.write_text(code + test)
        try:
            return subprocess.run([sys.executable, "-I", path], cwd=folder, capture_output=True, timeout=5).returncode == 0
        except subprocess.TimeoutExpired:
            return False


def check_json(text):
    try:
        found = json.loads(code_in(text))
    except json.JSONDecodeError:
        return False
    if not isinstance(found, dict) or set(found) != {"name", "date", "room"}:
        return False
    date = str(found["date"]).lower()
    return "tomas" in str(found["name"]).lower() and "214" in str(found["room"]) and "9" in date and ("mar" in date or "03" in date)


WORDS = ["theater", "theme", "then", "theory", "therapy", "thermal", "thesis", "thirst"]
FRENCH = ["biblioth", "ferme", "minuit", "jeudi"]


def bare(text):
    return text.strip().strip('."*').lower()


SKILLS = {
    "sql": check_sql,
    "roman": check_roman,
    "json": check_json,
    "french": lambda t: all(word in t.lower() for word in FRENCH),
    "count": lambda t: bare(t) in ("3", "three"),
    "reverse": lambda t: bare(t) == "lighthouse"[::-1],
    "words": lambda t: len(re.findall(r"[\w'\u2019\-]+", t)) == 12,
    "bigger": lambda t: bare(t) == "9.9",
    "mult": lambda t: bare(t).replace(",", "") == str(347 * 86),
    "sort": lambda t: [bare(word) for word in t.split(",")] == sorted(WORDS),
}
