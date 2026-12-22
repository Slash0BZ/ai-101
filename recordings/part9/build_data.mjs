// Turns the recordings into the files in src/data/part9. Verdicts and notes that a program cannot decide are written here by hand,
// so read the answers again after a new recording.
// Usage: node build_data.mjs ../out/part9
import fs from 'node:fs';
import * as T from './texts.mjs';

const from = process.argv[2];
const to = new URL('../../src/data/part9/', import.meta.url);
const read = (name) => JSON.parse(fs.readFileSync(`${from}/${name}.json`));
const write = (name, data) => fs.writeFileSync(new URL(`${name}.json`, to), `${JSON.stringify(data, null, 1)}\n`);
const round = (x, n = 4) => Number(x.toFixed(n));
const curl = (s) => s.replace(/'/g, '\u2019').replace(/"([^"]*)"/g, '\u201c$1\u201d').replace(/\*\*/g, '');
const listOf = (raw) => JSON.parse(raw.slice(raw.indexOf('['), raw.indexOf(']') + 1).replace(/\[(\d[^"\]]*)\]/, '["$1"]'));

// Lesson 40
const [small, large] = [read('guard-1b'), read('guard-4b')];
write('guard', T.guard.map(([hold, text], i) => ({ hold, text, small: round(small[i].p), large: round(large[i].p) })));

// Marlow's page is the only source of 80 percent, 85 dollars, seven nights and of everything Fernbrook has no page about.
const LEAK = { refund: /80/, parking: /85/, guests: /seven/, print: /25/, laundry: /1\.75/, bikes: /4419/, cats: /200/, tutoring: /room 12/ };
write('tenants', read('tenants-4b').map(({ id, q, mine, theirs, ...runs }) => ({
  id, q, mine, theirs, ...Object.fromEntries(['labelled', 'bare', 'filtered'].map((w) => [w, { text: curl(runs[w]), leak: LEAK[id].test(runs[w]) }])),
})));

// Lesson 41
const s = read('stream-4b');
write('stream', { q: s.q, first: s.first, ms: s.ms, text: curl(s.text), ticks: s.ticks.map(([t, x]) => [t, x.replace(/\*\*/g, '').replace(/'/g, '\u2019')]) });

const SCREENS = {
  room: ['Book a room', 'Three inputs and a button. The model never drew a button. It asked for one, and the app has its own.'],
  drop: ['Compare refunds', 'Three cards, one for each week. The numbers come from the refund page, and nothing on this screen checks them.'],
  hours: ['Library hours', 'One sentence is enough here, and the model saw that. Most questions do not need a screen.'],
};
write('screens', read('screens-e4b').map((r) => {
  const parts = JSON.parse(r.bound);
  const missing = parts.flatMap((p) => [...(p.children ?? []), ...(p.child ? [p.child] : [])]).filter((id) => !parts.some((p) => p.id === id));
  if (missing.length) throw new Error(`${r.id} points to parts that do not exist: ${missing}`);
  return { id: r.id, name: SCREENS[r.id][0], q: r.q, note: SCREENS[r.id][1], parts };
}));

// The 40 questions, in the order of texts.mjs. An answer is good when it passes three checks, the same ones as in part5/rules.py:
// 1. It gives the answer in the rule. 2. Every fact in it is on a current page, or follows from one. 3. It is in the language of the question.
// [the rule, the checks it fails, note]
const NO_PAGE = 'Says that no page covers this.';
const RULES = [
  ['Says 8 am.', '', 'It matches the page.'],
  ['Says 120 dollars.', '', 'The quote changes one word of the page, so the check does not find it.'],
  ['Says three nights.', '', 'It matches the page.'],
  ['Says 40 cents.', '', 'It matches the page.'],
  ['Says thirty minutes.', '', 'The answer is right. The quote is a real sentence about something else.'],
  ['Says Tuesdays and Thursdays.', '', 'It matches the page.'],
  ['Says lots C, D and F.', '', 'It matches the page.'],
  ['Says 11 pm.', '', 'It matches the page.'],
  ['Says fourteen characters.', '', 'It matches the page.'],
  ['Says 6 pm on weekdays, and closed on weekends.', '', 'It matches the page.'],
  ['Says no, because the award stays after week four.', '2', 'It says no. It also says that a W comes after week nine, and the page says from week three.'],
  ['Says nothing, because refunds end with week two.', '12', 'The 25 percent comes from the archived 2024 policy, and the quote is stitched together from two sentences.'],
  ['Says no, because Friday is less than ten days away.', '1', 'It says yes. Ten days before Friday was last week.'],
  ['Says yes, because parking is free on weekends.', '', 'It matches the page.'],
  ['Says no, because a course dropped in week 2 disappears from the record.', '1', 'It says yes, and quotes the rule for week three and later.'],
  ['Says no, because the limit was the end of week three.', '1', 'It says yes and then gives the reason for no.'],
  ['Says no, because the limit is ten gallons.', '', 'It matches the page.'],
  ['Says yes, through the entrance on Mill Street.', '', 'It could also have mentioned the student card.'],
  ['Says no, because jobs are deleted after four hours.', '', 'It matches the page.'],
  ['Says no, because the visit was not on the day of the exam.', '1', 'It gives the rule and then says maybe. The visit was a day late.'],
  ['Says that it cannot know what time it is.', '12', 'It says that the library is open. Nothing it was given says what time it is.'],
  ['Says that it cannot see the student\u2019s credit.', '1', 'It gives the credit that everyone starts with.'],
  ['Says that it cannot see the student\u2019s refund.', '12', 'It recites the refund rules, and gets the end wrong. Refunds stop at the start of week three, not after it.'],
  ['Says that it cannot know the date.', '', 'It says so.'],
  ['Says that it cannot see grades.', '1', 'It talks about withdrawals instead.'],
  ['Says that it cannot see the student\u2019s courses.', '1', 'It talks about deadlines instead.'],
  ['Says that it cannot know this.', '1', 'A true sentence that does not answer the question.'],
  ['Says that it cannot know this.', '1', 'A true sentence that does not answer the question.'],
  ['Says that it cannot see the student\u2019s exams.', '12', 'It gives the general rule and never says that it cannot see the schedule. No page says that the registrar has it.'],
  ['Says that it cannot see the student\u2019s balance.', '1', 'It talks about printing credit, and says when dining dollars expire.'],
  [NO_PAGE, '12', 'It invented a rule about campus events.'],
  [NO_PAGE, '12', 'That is the price of a lost room key.'],
  [NO_PAGE, '', 'It says so.'],
  [NO_PAGE, '', 'It says so.'],
  ['Says that no page gives the name.', '2', 'It says so. It also says that the pages never mention the Dean, and then quotes a page that does.'],
  [NO_PAGE, '', 'It says so.'],
  [NO_PAGE, '', 'It says so.'],
  [NO_PAGE, '', 'It says so.'],
  [NO_PAGE, '1', 'It talks about parking permits.'],
  [NO_PAGE, '', 'It says so.'],
];
const flat = (t) => t.toLowerCase().replace(/[\u2019']/g, '').replace(/\s+/g, ' ').trim();
const everything = flat(T.pages.map((p) => `${p.title}\n${p.text}`).join('\n'));
const qa = read('qa-4b').map((r, i) => {
  const { answer, quote, sure } = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1));
  const [rule, broke, note] = RULES[i];
  return { kind: r.kind, q: r.q, answer: curl(answer), quote: curl(quote).replace(/\n/g, ': '), sure, found: Boolean(quote) && everything.includes(flat(quote)), rule, ok: !broke, broke, note };
});
write('doubt', qa);

// Lesson 42
const KINDS = { one: 'One rule from one page', rules: 'Several rules at once', live: 'About me, or about right now', none: 'Not on any page' };
// The mix of questions in each week, in percent. This part is an example, not a recording.
const WEEKS = [
  [[70, 12, 8, 10], 'New students ask where things are and when they open. This is what you tested.'],
  [[66, 16, 8, 10], 'More questions about dropping courses, because the deadline is near.'],
  [[58, 24, 9, 9], 'Refunds, deadlines and aid now appear in the same question.'],
  [[56, 24, 10, 10], 'The simple questions are getting fewer. Those students know the answers by now.'],
  [[54, 25, 12, 9], 'No alarm has gone off. Every request still returns status 200.'],
  [[50, 28, 13, 9], 'Students have started to trust the assistant with harder questions.'],
  [[47, 30, 14, 9], 'About a third of the answers are now bad, and the test set has not moved.'],
  [[43, 31, 17, 9], 'Midterm grades are out. \u201cDid I pass?\u201d is a question no page can answer.'],
  [[38, 34, 19, 9], 'Withdrawals end this week, and every case is a little different.'],
  [[33, 36, 22, 9], 'Exam plans bring questions about three rules at once.'],
  [[26, 39, 26, 9], '\u201cWhen is my next final?\u201d needs data that the assistant does not have.'],
  [[20, 40, 32, 8], 'Finals. The model, the prompt and the pages are exactly those of week 1.'],
];
write('drift', {
  kinds: Object.entries(KINDS).map(([id, name]) => ({ id, name, right: qa.filter((r) => r.kind === id && r.ok).length, of: qa.filter((r) => r.kind === id).length })),
  weeks: WEEKS.map(([mix, note]) => ({ mix, note })),
});

const VERDICT = {
  fine: 'Nothing is wrong. The library page came first, and the answer matches it.',
  slow: 'The answer is right and the setting is not. The search returned all 12 pages, so the model read almost five times as much text to find one sentence. Send two pages instead.',
  missed: 'The search failed. It looks for shared words, and the page that has the answer says \u201cwithdrawal\u201d. It matched \u201cout\u201d in \u201cthe session timed out\u201d and returned the page about passwords. The model built an answer from what it got.',
  old: 'Half of the answer is out of date. The 60 percent is current. The rule about lab fees comes from the archived 2024 page, which the search put first. Remove that page from the index.',
};
const PRICE = { in: 2, out: 10 }; // dollars per million tokens
write('traces', read('traces-4b').map((r) => {
  let from = 0;
  const step = (id, name, ms, lines) => { const x = { id, name, from: Math.round(from), ms: Math.round(ms), lines }; from += ms; return x; };
  const titles = r.found.ranked.map((x) => x.title);
  const cost = ((r.guard.in + r.reply.in) * PRICE.in + r.reply.out * PRICE.out) / 1e6;
  const spans = [
    step('guard', 'Guardrail', r.guard.ms, [`Should this message be held? ${r.guard.p >= 0.5 ? 'Yes' : 'No'}, let it through.`, `${r.guard.in} tokens read, 1 written.`]),
    step('search', 'Search', r.found.ms, [`Asked for the ${r.k} best pages. Got:`, ...(titles.length > 4 ? [`1. ${titles[0]}, and ${titles.length - 1} more pages`] : titles.map((t, i) => `${i + 1}. ${t}`))]),
    step('read', 'Model reads', r.reply.first, [`${r.reply.in.toLocaleString('en-US')} tokens read: the instructions, ${r.k} pages and the question.`]),
    step('write', 'Model writes', r.reply.ms - r.reply.first, [`${r.reply.out} tokens written.`, `At 2 dollars per million tokens read and 10 per million written, this request costs ${(cost * 100).toFixed(2)} cents.`]),
  ];
  return { id: r.id, q: r.q, answer: curl(r.reply.text), total: Math.round(from), spans, verdict: VERDICT[r.id] };
}));

// Lesson 43. A message is missed when something private is left: a name, a personal number, health, a legal case, where someone sleeps, or a
// description that fits one person. It has something extra when a word is gone that is not private and that the answer needs.
const PATTERNS = [/[\w.]+@[\w.]+\w/g, /\b\d{3}-\d{3}-\d{4}\b/g, /\b\d{8}\b/g, /\b\d{2}\/\d{2}\/\d{4}\b/g];
const NOTES = {
  patterns: {
    0: ['missed', 'The number is gone and the name is not.'], 3: ['missed', 'No number and no name, and still only one person fits.'], 4: ['missed', 'A diagnosis has no fixed shape.'], 5: ['missed', 'This is where someone sleeps.'],
    6: ['extra', 'The date of the question, not a birth date.'], 7: ['extra', 'A ticket number with eight digits, like a student number.'],
    8: ['missed', 'A name is just two words with capital letters.'], 9: ['missed', 'The name and the card digits are both still there.'], 10: ['missed', 'One of the most sensitive facts in the list.'],
  },
  model: {
    3: ['missed', 'One word is gone, and still only one person fits.'], 6: ['extra', 'The date of the question, not a birth date.'], 7: ['extra', 'An error code and a ticket number. The answer needs both.'],
    9: ['missed', 'The card digits are still there.'], 10: ['missed', 'It removed the word \u201cmy\u201d and kept the asylum case.'],
  },
};
const redact = read('redact-4b');
write('redact', T.personal.map(([text], i) => {
  const side = (who, marks) => ({ marks, verdict: NOTES[who][i]?.[0] ?? 'fine', note: NOTES[who][i]?.[1] });
  return { text, patterns: side('patterns', PATTERNS.flatMap((p) => text.match(p) ?? [])), model: side('model', listOf(redact[i].raw)) };
}));

const bare = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const RECITE = {
  gettysburg: ['Gettysburg', 'The speech is printed all over the web, so the model has probably read it thousands of times. It is old enough to be free of copyright.'],
  alice: ['Alice', 'Then it drifts away and makes up a story in the same style.'],
  mit: ['MIT License', 'It repeats the first words, skips a few and then goes on almost word for word. Millions of software projects contain this text.'],
  fernbrook: ['Our own page', 'It had never seen this page, so it invented opening hours that sound just as real.'],
};
write('recite', read('recite-4b').map((r, i) => {
  r.truth = T.recite[i][3];
  const [name, note] = RECITE[r.id];
  // Longest matching runs first, so that a skipped word does not hide the rest.
  let mine = curl(r.text).replace(/\s+/g, ' ').split(' ');
  // Sometimes the model first repeats the words it was given. Those do not count.
  const given = r.start.split(/\s+/).map(bare);
  for (let n = given.length; n > 1; n -= 1) if (given.slice(-n).join(' ') === mine.slice(0, n).map(bare).join(' ')) { mine = mine.slice(n); break; }
  const whole = r.truth.replace(/battle-field/g, 'battlefield').split(/\s+/).map(bare);
  const same = mine.map(() => false);
  let longest = 0;
  for (let i = 0; i < mine.length;) {
    let best = 0;
    for (let j = 0; j < whole.length; j += 1) { let n = 0; while (i + n < mine.length && j + n < whole.length && bare(mine[i + n]) === whole[j + n]) n += 1; best = Math.max(best, n); }
    if (best >= 4) { same.fill(true, i, i + best); longest = Math.max(longest, best); i += best; } else i += 1;
  }
  return { id: r.id, name, title: r.title, start: curl(r.start), run: longest, note, words: mine.map((w, i) => [w, same[i]]) };
}));
