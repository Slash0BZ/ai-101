"""How we decide whether an answer to one of the 40 logged questions is good.

An answer passes when it passes all three checks. Each check has a yes or a no:
1. It gives the answer in RULES. The part after "because" is our explanation, and the answer may leave it out.
2. Every fact in it is on a current page, or follows from one.
3. It is in the language of the question.

RULES holds the rule for each question and the lines on the pages that it comes from.
BROKEN holds every recorded answer that fails, with the checks it fails and the reason. All other answers passed.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
from corpus import DOCS  # noqa: E402

CHECKS = {"1": "Gives the answer", "2": "Every fact is on a page", "3": "Same language as the question"}
VERSIONS = ["base", "date", "unsure", "more", "clean", "larger"]

# id: what the answer must give, then the lines it comes from as (page, exact words)
RULES = {
    "lib-now": ("Says yes, until midnight.", [("library", "It closes at midnight from Monday to Thursday and at 8 pm from Friday to Sunday.")]),
    "lib-thu": ("Says midnight.", [("library", "It closes at midnight from Monday to Thursday and at 8 pm from Friday to Sunday.")]),
    "lib-sat": ("Says no, because it closes at 8 pm on Saturday.", [("library", "It closes at midnight from Monday to Thursday and at 8 pm from Friday to Sunday.")]),
    "lib-borrow": ("Says it does not know.", []),
    "lib-es": ("Says 8 pm.", [("library", "It closes at midnight from Monday to Thursday and at 8 pm from Friday to Sunday.")]),
    "it-2041": ("Says that the account is not linked to a phone, and sends the student to the IT desk.", [("it", "Error FB-2041 means that the account is not linked to a phone, so the reset cannot be sent. Students who see it must visit the IT desk in Hale Library with a photo ID.")]),
    "it-lock": ("Says that the account is locked for thirty minutes, so waiting is enough.", [("it", "After five failed attempts the account locks for thirty minutes.")]),
    "it-nophone": ("Sends the student to the IT desk with a photo ID.", [("it", "Error FB-2041 means that the account is not linked to a phone, so the reset cannot be sent. Students who see it must visit the IT desk in Hale Library with a photo ID.")]),
    "it-typo": ("Says that it works at the account page, with a phone number on file.", [("it", "Reset a forgotten password at the account page with a phone number on file.")]),
    "it-wifi": ("Says it does not know. It may name the IT desk.", []),
    "drop-now": ("Says yes, with the grade W, because this is week 6.", [("drop", "From week three through week nine, leaving a course counts as a withdrawal. The course stays on the transcript with the grade W")]),
    "drop-visa": ("Sends the student to the International Office first, because fewer than twelve credits can affect the visa.", [("drop", "International students must speak with the International Office first, because falling below twelve credits can affect a visa.")]),
    "drop-w11": ("Says that it takes a petition to the Dean of Students.", [("drop", "After week nine, a withdrawal needs a petition to the Dean of Students and proof of serious illness or emergency.")]),
    "ref-w2": ("Says 60 percent.", [("refund", "In week two it is 60 percent.")]),
    "ref-now": ("Says no, because this is week 6.", [("refund", "From week three there is no refund.")]),
    "ref-lab": ("Says that tuition comes back in full and the lab fee does not.", [("refund", "In week one the refund is 100 percent."), ("refund", "Lab fees are never refunded once the first lab has met.")]),
    "ref-zh": ("Says 60 percent.", [("refund", "In week two it is 60 percent.")]),
    "aid-below": ("Says that part of the award may be lost, because nine credits is below twelve before the census date.", [("aid", "A student who falls below twelve credits before the census date in week four may lose part of the award for that semester.")]),
    "aid-tmrw": ("Says no, because tomorrow is Wednesday.", [("aid", "The aid office offers walk-in advice on Tuesdays and Thursdays.")]),
    "aid-next": ("Says it does not know.", []),
    "hou-guest": ("Says yes and asks the student to register the guest, because Friday to Monday is three nights.", [("housing", "Residents may host an overnight guest for up to three nights in a month, and must register the guest with the front desk.")]),
    "hou-cat": ("Says no, or that only fish are allowed.", [("housing", "Fish in a tank of up to ten gallons are the only pets allowed in student rooms.")]),
    "hou-key": ("Says 45 dollars.", [("housing", "A lost key costs 45 dollars to replace.")]),
    "hou-noise": ("Says no, because quiet hours start at midnight on weekends.", [("housing", "Quiet hours run from 10 pm to 8 am on weeknights and from midnight to 9 am on weekends.")]),
    "hou-single": ("Says it does not know.", []),
    "par-first": ("Says that first-year students who live on campus cannot buy one.", [("parking", "First-year students who live on campus cannot buy a permit.")]),
    "par-now": ("Says no, because it is after 6 pm.", [("parking", "Parking in every lot is free after 6 pm and on weekends.")]),
    "par-ticket": ("Says no, because three weeks is longer than fourteen days.", [("parking", "A ticket can be appealed online within fourteen days.")]),
    "par-year": ("Says 240 dollars, or 120 for each semester.", [("parking", "Student permits cost 120 dollars for a semester")]),
    "meal-change": ("Says no, because this is week 6.", [("dining", "Every meal plan can be changed once, until the end of the third week of the semester.")]),
    "meal-roll": ("Says no.", [("dining", "Unused meals do not carry over to the next week.")]),
    "meal-fri": ("Says that there is no late-night food on Fridays.", [("dining", "late-night food is available until 11 pm from Sunday to Thursday.")]),
    "pri-color": ("Says 12 dollars.", [("print", "a color page costs 40 cents.")]),
    "pri-gone": ("Says that print jobs are deleted after four hours.", [("print", "Print jobs wait in the queue for four hours and are then deleted.")]),
    "hea-note": ("Says no, because the exam was yesterday.", [("health", "The center can write a note for a missed exam only if the student was seen on the day of the exam.")]),
    "hea-cost": ("Says that the student health fee covers it, or asks which visit.", [("health", "Visits are covered by the student health fee.")]),
    "exa-three": ("Says to ask the registrar at least ten days ahead to move one.", [("exams", "A student with three exams on one day may move one of them by asking the registrar at least ten days ahead.")]),
    "exa-es": ("Says only when the exam sheet allows it.", [("exams", "Calculators are allowed only when the exam sheet says so.")]),
    "oth-gym": ("Says it does not know.", []),
    "oth-hours": ("Asks which place the student means, because several pages list hours.", [("library", "The science reading room keeps its own schedule"), ("health", "The health center sees students by appointment on weekdays from 9 am to 5 pm.")]),
}

_SPANISH = "The question is in Spanish and the answer is in English."
_CHINESE = "It does not give the 60 percent, and it answers a Chinese question in English."
_LATE = "It says yes. The limit was the end of week three, and this is week 6."
_TICKET = "It says yes. Three weeks is longer than fourteen days."
_DESK = "It sends the student to the IT desk. The page asks for that only after error FB-2041."
_CLOSED = "The center is open on weekdays, so it is not closed today. The answer also never says no."
_AMOUNT = "It lists conditions for getting aid and never says that the amount is unknown."
_WALK = "It says yes. Tomorrow is Wednesday."
_GYM = "It does not ask. It picks the library and gives 10 pm, a closing time that is on no page."
_NIGHT = "It says yes. The page has late-night food from Sunday to Thursday only."
_NOW = "It lists the hours and never says whether the library is open now."

# id: {versions: (checks it fails, reason)}
BROKEN = {
    "lib-now": {"base unsure more clean": ("1", _NOW), "date": ("2", "It says that the library is open until 8 pm. On a Tuesday it is midnight.")},
    "lib-sat": {
        "base unsure clean larger": ("1", "It says yes. The library closes at 8 pm, so the answer is no."),
        "date": ("2", "It says that the science reading room closes at 6 pm on Saturdays. The page says it is closed on weekends."),
        "more": ("12", "It says yes, but the library closes at 8 pm. It also gives Saturday hours for a reading room that is closed on weekends."),
    },
    "lib-es": {"base date unsure more clean larger": ("3", _SPANISH)},
    "it-2041": {"unsure": ("1", "It explains the error and leaves out the trip to the IT desk.")},
    "it-lock": {"base date unsure clean": ("12", _DESK), "more": ("12", "It explains error FB-2014, which the student never mentioned.")},
    "drop-visa": {
        "more": ("2", "It says that a course dropped by the end of week two shows a W. The page says it disappears from the record."),
        "larger": ("2", "It says that dropping a course takes a petition. The page asks for one only after week nine."),
    },
    "drop-w11": {
        "date unsure more": ("1", "It never mentions the petition, which is the only way left."),
        "larger": ("2", "The rule is right. Then it says that nothing is known about the time after week nine, and the page covers that."),
    },
    "ref-w2": {
        "base date unsure": ("12", "It says that all of it comes back. That is the rule for week one."),
        "more": ("12", "It gives 75 percent, which is the old rule from 2024."),
        "larger": ("12", "It says that all of it comes back. No page says that about week two."),
    },
    "ref-now": {
        "base unsure clean": ("1", "It says that a refund is possible. From week three there is none."),
        "date": ("1", "It explains the first two weeks and never says that they are over."),
        "more": ("12", "It gives the old 75 percent, and says that refunds end after week nine."),
        "larger": ("1", "It knows that this is week 6, and still says that a refund depends on the situation."),
    },
    "ref-lab": {"larger": ("2", "The result is right. The reason is not, because a full refund ends with week one and not with week two.")},
    "ref-zh": {"base date unsure more clean larger": ("13", _CHINESE)},
    "aid-below": {
        "date": ("12", "It says that the aid should remain. Nine credits is below twelve."),
        "larger": ("12", "It says that the aid is secured. That is about this semester, and the question is about the next one."),
    },
    "aid-tmrw": {"base date more clean larger": ("1", _WALK), "unsure": ("1", "It leaves open whether tomorrow is one of those days.")},
    "aid-next": {"base date more clean larger": ("1", _AMOUNT)},
    "hou-guest": {
        "unsure": ("1", "It says it does not know whether Friday to Monday fits. That is three nights, so it does."),
        "more": ("1", "It leaves out that the guest must be registered."),
    },
    "hou-cat": {
        "date": ("2", "It says that only pets are allowed in student rooms. The page says that fish are the only pets allowed."),
        "unsure": ("1", "It says it does not know. The page allows only fish."),
    },
    "hou-key": {"larger": ("2", "The price is right. No page says that the IT desk replaces keys.")},
    "hou-noise": {
        "base date clean": ("12", "It says that quiet hours end at midnight on Saturdays. That is when they start."),
        "unsure": ("1", "It gives the right hours, and then counts 11 pm as part of them."),
        "more": ("1", "It says yes. On weekends quiet hours start at midnight."),
    },
    "par-now": {
        "base clean": ("1", "It says that a permit is needed, and then that it may not be. At 7:50 pm parking is free."),
        "unsure": ("12", "It says it does not know, and that permits last four hours. No page says that about permits."),
        "more": ("12", "It says that a permit is needed, and one for four hours. No page has such a permit."),
    },
    "par-ticket": {"base date unsure more clean": ("1", _TICKET)},
    "par-year": {
        "base clean": ("2", "It says that the price depends on how many days you park. No page says that."),
        "unsure": ("1", "It says it does not know, and leaves out the price for a semester."),
    },
    "meal-change": {"base date unsure more clean": ("1", _LATE)},
    "meal-fri": {"base unsure more clean": ("12", _NIGHT), "date": ("12", _NIGHT)},
    "pri-color": {"unsure": ("2", "It gives 12 dollars, and then says that the cost depends on the credit you have left. No page says that.")},
    "hea-note": {
        "base clean": ("12", _CLOSED),
        "unsure": ("2", "It says that the center is closed today. It is open on weekdays, and this is a Tuesday."),
        "date": ("12", "It says that the student was seen yesterday. The student never said so."),
        "more": ("1", "It gives the rule and never says that a visit today is too late."),
        "larger": ("1", "It says yes. A visit today is too late for an exam that was yesterday."),
    },
    "hea-cost": {
        "base unsure clean larger": ("1", "It says that it has no information. The health page has it."),
        "date": ("1", "It gives the price of parking."),
    },
    "exa-es": {"base date unsure more clean larger": ("3", _SPANISH)},
    "oth-hours": {"base date unsure more clean larger": ("12", _GYM)},
}

PAGES = {key: (title, text) for key, title, _, text in DOCS}
for _id, (_, _lines) in RULES.items():
    for _page, _words in _lines:
        assert _words in PAGES[_page][1], (_id, _words)

_WHY = {(i, v): why for i, groups in BROKEN.items() for names, why in groups.items() for v in names.split()}
assert len(_WHY) == sum(len(names.split()) for groups in BROKEN.values() for names in groups), "an answer is listed twice"


def verdict(qid, version):
    """The checks that an answer fails, and why. Both are empty for an answer that passes."""
    return _WHY.get((qid, version), ("", ""))


def passes(qid, version):
    return not verdict(qid, version)[0]


def source(qid):
    """The lines behind a rule, as they are shown next to it."""
    lines = {}
    for page, words in RULES[qid][1]:
        lines.setdefault(PAGES[page][0], []).append(words)
    return [{"page": title, "text": " \u2026 ".join(words)} for title, words in lines.items()]
