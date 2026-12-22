"""Lesson 24. The model turns 16 short passages into a knowledge graph, and answers questions with and without it."""

import json, re, sys
from pathlib import Path

import numpy as np

from ask import ask

sys.path.insert(0, str(Path(__file__).parent.parent))
from embed import emb

T = [
    "CS 110 Introduction to Programming has no prerequisite. It is taught by Omar Haddad.",
    "CS 210 Data Structures requires CS 110. It is taught by Lena Fisk.",
    "CS 201 Computer Organization requires CS 110. It is taught by Omar Haddad.",
    "MA 120 Calculus has no prerequisite. It is taught by Pia Lund.",
    "MA 210 Linear Algebra requires MA 120. It is taught by Pia Lund.",
    "CS 340 Machine Learning requires CS 210 and MA 210. It is taught by Ana Ruiz.",
    "CS 330 Operating Systems requires CS 201 and CS 210. It is taught by Tomas Berg.",
    "CS 480 Robotics requires CS 340. It is taught by Ana Ruiz.",
    "CS 455 Computer Security requires CS 330. It is taught by Tomas Berg.",
    "Ana Ruiz leads the Rover Lab.",
    "Tomas Berg leads the Systems Lab.",
    "Lena Fisk works in the Learning Center.",
    "The Rover Lab is in Keller Hall.",
    "The Systems Lab is in Dunn Hall.",
    "The Learning Center is in Hale Library.",
    "Keller Hall will be closed for repairs in March.",
]
facts = []
for n, t in enumerate(T):
    r = ask(f"""Turn the text into facts for a knowledge graph. Write one fact per line as: subject | relation | object
Use only these relations: requires, taught by, leads, works in, located in, closed in.
Use course codes such as CS 110, not course titles. Leave out anything the text does not say.

Text: {t}""", max=120)
    for line in r["text"].splitlines():
        parts = [re.sub(r"^The ", "", p.strip(" -*")) for p in line.split("|")]
        if len(parts) == 3:
            facts.append({"s": parts[0], "r": parts[1].lower(), "o": parts[2], "from": n})
            print(parts, flush=True)

vectors = emb(T)
Q = [
    ("robotics", "I have not taken any courses yet. Which courses must I finish before I can take CS 480 Robotics?"),
    ("keller", "Which courses are taught by someone whose lab is in Keller Hall?"),
    ("teacher", "Who teaches CS 210 Data Structures?"),
]
answers = []
for qid, q in Q:
    top = [int(i) for i in np.argsort(-(vectors @ emb([q])[0]), kind="stable")[:4]]
    text = ask("Answer the student's question using only these passages. Reply with one or two short sentences.\n\n" + "\n".join(T[i] for i in top) + f"\n\nQuestion: {q}", max=120)["text"]
    answers.append({"id": qid, "q": q, "top": top, "text": text})
    print(q, top, text, flush=True)
json.dump({"passages": T, "facts": facts, "questions": answers}, open(Path(__file__).parent.parent / "out" / "part6" / "graph.json", "w"), ensure_ascii=False, indent=1)
