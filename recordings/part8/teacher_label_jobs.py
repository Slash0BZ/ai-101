"""Clean the teacher's messages and ask the teacher to sort each one, without showing the topic it wrote them for."""
import json
import re
import sys

from tasks import HERE, SORT_TEST

def job(name, text):
    return {"id": name, "max": 4, "turns": [{"u": (
        "A university help desk sorts messages into six groups.\n"
        "Courses: classes, enrollment, majors, credits, grades. Money: bills, fees, refunds, scholarships, pay. "
        "Library: books, articles, study rooms, library printing. Accounts: logins, passwords, codes, email accounts. "
        "Housing: rooms, roommates, repairs, guests, laundry. Health: illness, injury, counseling, medicine, appointments with a nurse or doctor.\n\n"
        f"Message: {text}\n\nReply with the group name only."
    )}]}


written = json.loads(open(sys.argv[1]).read())
known = {m.lower() for m, _ in SORT_TEST}
seen, jobs = set(), []
PER_TOPIC = 7  # Enough for 240 examples after the check, and it keeps the labeling short.
for key, record in written.items():
    for line in record["text"][0].split("\n")[:PER_TOPIC]:
        text = re.sub(r"^[-*\d.\s\"“]+|[\"”\s]+$", "", line.strip())
        if not 4 <= len(text.split()) <= 20 or "[" in text or text.lower() in seen | known:
            continue
        seen.add(text.lower())
        jobs.append(job(f"{key}|{text}", text))
HERE.joinpath("jobs/teacher-label.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))
HERE.joinpath("jobs/teacher-exam.json").write_text(json.dumps([job(str(i), m) for i, (m, _) in enumerate(SORT_TEST)], indent=1))
print(len(jobs), "messages")
