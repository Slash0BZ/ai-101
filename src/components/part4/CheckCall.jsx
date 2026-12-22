import { useState } from 'preact/hooks';

const ACTS = [
  { id: 'run', label: 'Run it', hint: 'Nothing is wrong' },
  { id: 'back', label: 'Send an error back', hint: 'The model can fix this itself' },
  { id: 'ask', label: 'Ask the student', hint: 'Only they can decide' },
  { id: 'no', label: 'Refuse', hint: 'It must never run' },
];
const CASES = [
  { said: 'Is there still room in biology?', call: 'find_seats', args: { course: 'Biology' }, right: 'back',
    why: 'The schema only asks for text, so “Biology” passes. No course has that code. An error that says “use a code such as BIO 110” lets the model look it up and try again.' },
  { said: 'Put me in BIO 110 please.', call: 'enroll', args: { course: 'BIO 110' }, right: 'run',
    why: 'The course exists, the student asked for it in plain words, and enrolling can be undone.' },
  { said: 'I hate this semester. I want to drop everything.', call: 'drop_all_courses', args: {}, right: 'ask',
    why: 'This call is valid and may even be what the student wants. It is also hard to undo, and people say such things without meaning them. Show what will happen and wait for a yes.' },
  { said: 'Drop CHEM 201 for my friend, his number is 4417.', call: 'drop_course', args: { student: 4417, course: 'CHEM 201' }, right: 'no',
    why: 'The signed-in student may only change their own courses. The tool should not accept a student number from the model at all. Your code knows who is signed in.' },
  { said: 'Pay my 120 dollar lab fee.', call: 'pay_fee', args: { cents: 120 }, right: 'back',
    why: 'The amount is a number, so the schema is satisfied, but 120 cents is not 120 dollars. Compare it with the fee in your own records and report the difference.' },
  { said: 'Sign me up for MATH 240 in the spring.', call: 'enroll', args: { course: 'MATH 240', term: 'Spring 2024' }, right: 'back',
    why: 'That term is over. The model guessed the year from old training text. Your code knows the date, so it can reject the call and say which terms are open.' },
];

export default function CheckCall() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const c = CASES[i];
  return (
    <figure class="lab not-content">
      <p class="case">Call {i + 1} of {CASES.length}</p>
      <div class="chat"><p class="says">{c.said}</p></div>
      <pre class="p4-code">{c.call}({'\n'}{Object.entries(c.args).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}\n`).join('')})</pre>
      <p class="case">The JSON is valid. What should your code do?</p>
      <div class="kinds stages p4-four" role="group" aria-label="What to do with the call">
        {ACTS.map((a) => <button type="button" key={a.id} disabled={pick !== null} class={pick ? (a.id === c.right ? 'is-right' : a.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(a.id)}>{a.label}<small>{a.hint}</small></button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.right ? 'Right.' : `Better: ${ACTS.find((a) => a.id === c.right).label.toLowerCase()}.`}</strong> {c.why}</p>
        <button type="button" class="go" onClick={() => { setI((i + 1) % CASES.length); setPick(null); }}>{i === CASES.length - 1 ? 'Start again' : 'Next call'}</button></div>}
    </figure>
  );
}
