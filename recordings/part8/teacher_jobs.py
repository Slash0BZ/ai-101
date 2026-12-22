"""Prompts that make the teacher (Gemma 3 4B) write practice messages for the sorting task."""
import json
from pathlib import Path

TOPICS = {
    "Courses": ["adding or dropping a class", "a class that is full", "choosing a major or minor", "clashing timetables", "transfer credit", "graduation requirements", "prerequisites", "pass/fail and transcripts"],
    "Money": ["a tuition bill", "a scholarship that is late", "a refund", "paying in parts", "a charge they do not recognize", "student loans", "a campus job's pay", "what a fee is for"],
    "Library": ["borrowing or renewing a book", "a late book", "opening hours of the library", "booking a study room", "finding an article", "a book someone else has", "printing in the library", "something lost in the library"],
    "Accounts": ["a forgotten password", "being locked out of the student portal", "a login code that never arrives", "a hacked account", "changing a username or email address", "being logged out again and again", "a new phone and two-step sign in", "an account that is not active yet"],
    "Housing": ["a broken heater, light or sink", "a noisy roommate", "changing rooms", "overnight guests", "move-in and move-out dates", "a lost room key", "what is allowed in a dorm room", "laundry machines"],
    "Health": ["feeling sick", "an injury", "seeing a counselor", "vaccines", "a prescription", "an appointment with a doctor or nurse", "allergies", "sleep and stress"],
}
jobs = [
    {"id": f"{group}|{topic}", "t": 0.9, "max": 330, "turns": [{"u": (
        f"Write 12 different short messages that university students might send to a help desk about {topic}. "
        "Make them sound like real people: some are questions, some are complaints, some are casual with no capital letters. "
        "Each message has between 5 and 16 words. Do not use names. Write one message per line, with no numbers and nothing else."
    )}]}
    for group, topics in TOPICS.items() for topic in topics
]
Path(__file__).parent.joinpath("jobs").mkdir(exist_ok=True)
Path(__file__).parent.joinpath("jobs/teacher-write.json").write_text(json.dumps(jobs, indent=1))
