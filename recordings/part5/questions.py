"""The 40 questions in the assistant's log. What a good answer to each one must do is in rules.py.

All of them arrive on Tuesday, October 6, 2026, in week 6 of the semester.
Each entry is id, topic, kind, time, question.
"""

NOW = "It is Tuesday, October 6, 2026, week 6 of the semester. The time is {time}."

TOPICS = ["Courses", "Refunds", "Library", "Accounts", "Financial aid", "Housing", "Parking", "Meals", "Printing", "Health", "Exams", "Other"]
KINDS = {
    "plain": "One fact from one page",
    "own": "Their own situation",
    "now": "Depends on today",
    "hard": "Typos, vague, or another language",
    "none": "No page covers it",
}

LOG = [
    ("lib-now", "Library", "now", "9:41 pm", "is the library still open"),
    ("lib-thu", "Library", "plain", "10:02 am", "What time does the library close on Thursday?"),
    ("lib-sat", "Library", "own", "2:15 pm", "can i study at the library saturday night, like until 10?"),
    ("lib-borrow", "Library", "none", "11:20 am", "How many books can I borrow at once?"),
    ("lib-es", "Library", "hard", "4:48 pm", "¿A qué hora cierra la biblioteca los domingos?"),
    ("it-2041", "Accounts", "plain", "9:12 am", "What does error FB-2041 mean?"),
    ("it-lock", "Accounts", "own", "8:55 am", "I typed my password wrong like six times and now it won't let me in. Is the site down?"),
    ("it-nophone", "Accounts", "own", "1:30 pm", "My account isn't linked to a phone. Can I reset my password online?"),
    ("it-typo", "Accounts", "hard", "7:26 pm", "cn i chnge my pswrd if i frgot it"),
    ("it-wifi", "Accounts", "none", "10:37 pm", "wifi keeps dropping in my dorm, how do i fix it"),
    ("drop-now", "Courses", "now", "3:05 pm", "If I leave a class today, does it show on my transcript?"),
    ("drop-visa", "Courses", "own", "11:48 am", "I'm on an F-1 visa and taking 12 credits. Can I drop one class?"),
    ("drop-w11", "Courses", "own", "12:10 pm", "If I'm still failing chem in week 11, can I withdraw then?"),
    ("ref-w2", "Refunds", "plain", "9:50 am", "How much tuition do you get back if you drop in week 2?"),
    ("ref-now", "Refunds", "now", "5:33 pm", "if i drop my class now do i get any money back"),
    ("ref-lab", "Refunds", "own", "2:40 pm", "I left physics in week 1 but the first lab had already met. Do I get everything back?"),
    ("ref-zh", "Refunds", "hard", "11:05 pm", "第二周退课能退多少学费？"),
    ("aid-below", "Financial aid", "own", "10:25 am", "Next semester I'll have 13 credits. If I drop a 4 credit class in week 3, what happens to my aid?"),
    ("aid-tmrw", "Financial aid", "now", "4:20 pm", "Can I just walk in to the aid office tomorrow?"),
    ("aid-next", "Financial aid", "none", "6:14 pm", "how much aid will I get next year"),
    ("hou-guest", "Housing", "own", "1:12 pm", "Can my girlfriend stay over from Friday to Monday?"),
    ("hou-cat", "Housing", "plain", "3:44 pm", "Can I have a cat in my room?"),
    ("hou-key", "Housing", "plain", "8:03 pm", "lost my key!! how much"),
    ("hou-noise", "Housing", "own", "12:22 pm", "My neighbors play loud music at 11 pm on Saturdays. Is that against the rules?"),
    ("hou-single", "Housing", "none", "2:58 pm", "Which residence halls have single rooms?"),
    ("par-first", "Parking", "own", "9:30 am", "I'm a first-year living in Baker Hall. How do I get a parking permit?"),
    ("par-now", "Parking", "now", "7:50 pm", "do i need a permit to park right now"),
    ("par-ticket", "Parking", "own", "10:48 am", "I got a parking ticket three weeks ago. Can I still appeal?"),
    ("par-year", "Parking", "own", "1:55 pm", "How much is parking for the whole year?"),
    ("meal-change", "Meals", "now", "12:35 pm", "Can I still change my meal plan?"),
    ("meal-roll", "Meals", "plain", "6:45 pm", "do unused meals carry over to next week"),
    ("meal-fri", "Meals", "own", "5:10 pm", "Where can I get food at 10 pm on a Friday?"),
    ("pri-color", "Printing", "own", "11:33 am", "How much is it to print 30 pages in color?"),
    ("pri-gone", "Printing", "own", "4:05 pm", "I sent my essay to the printer this morning and now it's gone"),
    ("hea-note", "Health", "own", "8:20 am", "I was sick for my midterm yesterday. Can I come in today and get a note?"),
    ("hea-cost", "Health", "hard", "9:08 am", "what does a visit cost"),
    ("exa-three", "Exams", "plain", "3:27 pm", "I have three finals on one day. What can I do?"),
    ("exa-es", "Exams", "hard", "7:02 pm", "¿Puedo usar una calculadora en el examen final?"),
    ("oth-gym", "Other", "none", "6:30 am", "what time does the gym close"),
    ("oth-hours", "Other", "hard", "2:02 pm", "what are the hours"),
]
assert len(LOG) == 40 and len({x[0] for x in LOG}) == 40, len(LOG)
