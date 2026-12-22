"""Lesson 18: one long answer, used to show what streaming looks like."""
from llm import Store, log, say, user

ASK = "How should a first-year student plan a semester? Write about 280 words of plain text in short paragraphs, without headings, lists or bold text."
log(Store("reply").get("text", lambda: say(user(ASK), max_tokens=460)))
