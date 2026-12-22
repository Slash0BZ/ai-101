"""Lesson 24. A question about a whole pile of text: 40 invented student comments."""

import collections, json, sys
from pathlib import Path

import numpy as np

from ask import ask

sys.path.insert(0, str(Path(__file__).parent.parent))
from embed import emb

C = [
    "The wifi in Morrow Hall drops every evening around nine.", "Waited 25 minutes for a sandwich between classes.", "Lot D is full by 8:15, so my permit is useless.", "Registration logged me out twice while the last seat went to someone else.",
    "My room is 82 degrees and the radiator will not turn off.", "Lost connection in the middle of an online quiz.", "Please open a second register at lunch, the queue goes out of the door.", "Great orientation week, thank you!",
    "The course planner shows classes that have not been offered since 2023.", "I pay 120 dollars and still circle for half an hour.", "Can't join video calls from the library basement, no signal.", "No hot water on the third floor since Monday.",
    "The Commons runs out of vegetarian food by 6:30.", "Internet in the dorm is slower than my phone.", "Someone parks in the accessible spots every day and nobody checks.", "Lecture recordings are really helpful.",
    "The waiting list never moves, and nobody tells you why.", "The printer driver won't install over fern-secure because it keeps disconnecting.", "Lunch line made me late to lab again.", "Got a ticket although the machine was broken.",
    "There is a leak above my desk, reported three times.", "Wifi password reset every week, why?", "Dinner closes too early for people with evening classes.", "Had to register at 6 am and the page crashed.",
    "I now do my homework at a cafe because the network there works.", "Coffee bar takes cash only on some days.", "The elevator in Dunn has been broken for a month.", "Parking near the gym disappears whenever there is a game.",
    "Our whole floor shares one access point and it shows.", "Two required classes are at the same time.", "Upload of my final project failed three times on campus.", "The salad bar is always empty after one.",
    "Heating came on in September and never stopped.", "I would like more bike racks.", "The signal in the lecture hall is so weak that I can't open the slides.", "Portions got smaller and prices went up.",
    "Thanks to the night shuttle drivers!", "The network goes down whenever it rains, no joke.", "The lot F gate was closed and there was no sign.", "Streaming a lecture in my room is impossible after dinner.",
]
THEMES = ["internet", "food", "parking", "registration", "buildings", "other"]
Q = "What are students most unhappy about?"
top = [int(i) for i in np.argsort(-(emb(C) @ emb([Q])[0]), kind="stable")[:5]]
rag = ask("Answer the question using only these student comments. Reply with one or two short sentences.\n\n" + "\n".join(f"- {C[i]}" for i in top) + f"\n\nQuestion: {Q}", max=100)["text"]
print([C[i] for i in top], rag, flush=True)
labels = []
for c in C:
    r = ask(f"Which topic is this student comment about? Choose one: {', '.join(THEMES)}. Reply with the topic only. Use other for praise.\n\nComment: {c}", max=8)["text"].lower().strip(".* ")
    labels.append(r)
    print(r, "|", c, flush=True)
count = collections.Counter(labels).most_common()
summary = ask("Forty student comments were sorted by topic. The counts are: " + ", ".join(f"{k} {n}" for k, n in count) + f'. ("Other" includes praise.)\n\nQuestion: {Q} Reply with one or two short sentences.', max=100)["text"]
print(count, summary)
json.dump({"q": Q, "comments": C, "themes": THEMES, "labels": labels, "top": top, "rag": rag, "all": summary}, open(Path(__file__).parent.parent.parent / "src" / "data" / "part6" / "comments.json", "w"), ensure_ascii=False, indent=1)
