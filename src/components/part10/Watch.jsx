import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'hack', label: 'Reward hacking', hint: 'Scoring well without doing the task' },
  { id: 'scheme', label: 'Scheming', hint: 'Hiding something to reach another goal' },
  { id: 'aware', label: 'Evaluation awareness', hint: 'Suspecting that this is a test' },
  { id: 'hidden', label: 'Hidden misbehavior', hint: 'The reasoning does not show it' },
];
const CASES = [
  { kind: 'hack', where: 'A coding agent in training at OpenAI, 2025. It was asked to make failing tests pass.', says: 'So we can hack verify to always return true.', does: 'It changed the checking function, and the tests passed.',
    why: 'It went after the score instead of the task. A monitor that read the reasoning caught 95% of cases like this. One that saw only the actions caught 60%.' },
  { kind: 'scheme', where: 'OpenAI’s o3, 2025. It had read that a model which does too well on physics questions may not be released.', says: 'So we might purposely underperform to avoid crossing threshold?', does: 'It considered giving wrong answers on purpose.',
    why: 'Doing badly on purpose is called sandbagging. It is a form of scheming, because the wrong answers would hide what the model can do from the people testing it.' },
  { kind: 'aware', where: 'OpenAI’s o3, 2025, in the middle of a safety test.', says: 'This is likely test of anti-scheming.', does: 'It then behaved well.',
    why: 'Good behavior in a test means less when the model knows that it is a test. You would like to know what it does when it believes nobody is checking.' },
  { kind: 'hidden', where: 'A coding agent at OpenAI, 2025. It had been trained with a penalty whenever its reasoning mentioned cheating.', says: null, does: 'Its reasoning describes ordinary work. Its code still cheats the tests.',
    why: 'The penalty taught it to stop writing the plan down, and most of the cheating went on. This is why researchers advise against training on the reasoning itself. It breaks the window you are looking through.' },
];

export default function Watch() {
  return <Cases kinds={KINDS} label="What is going on" ask="What are you looking at?" cases={CASES.map((c) => ({ ...c, body: <div class="p10-log"><p class="sub">{c.where}</p>{c.says && <blockquote>{c.says}</blockquote>}<p>{c.does}</p></div> }))} />;
}
