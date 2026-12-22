import { useState } from 'preact/hooks';

const ACTS = [['keep', 'Keep'], ['cut', 'Cut'], ['move', 'Move out']];
const LINES = [
  { t: 'Run the tests with `npm run check`. `npm test` skips half of them.', a: 'keep', tok: 20, why: 'The agent would guess `npm test` and believe a result that means little.' },
  { t: 'This is a web app written in JavaScript.', a: 'cut', tok: 10, why: 'The agent sees that as soon as it opens a file.' },
  { t: 'Write clean, high-quality code and think carefully.', a: 'cut', tok: 10, why: 'It names nothing to do or avoid, so nobody can check whether it was followed.' },
  { t: 'Do not edit `src/generated`. The build overwrites it.', a: 'keep', tok: 14, why: 'A mistake that looks fine until the next build. Nothing in the code warns about it.' },
  { t: 'How to publish a release, in 40 steps: 1. Update the version number\u2026', a: 'move', tok: 900, why: 'Needed once a month. Put it in its own file and leave one line here that says where it is.' },
  { t: '`src/components` holds the components. `src/data` holds the data. `src/styles`\u2026', a: 'cut', tok: 160, why: 'A list of folders goes out of date, and the agent can list them itself. In the study below, such overviews did not help.' },
  { t: 'Dates from the registrar come as day/month, not month/day.', a: 'keep', tok: 14, why: 'Nothing in the data shows this. 03/04 looks right either way.' },
  { t: 'Our full style guide for help texts: Address the student as \u201cyou\u201d. Prefer\u2026', a: 'move', tok: 2400, why: 'Useful when writing help texts and dead weight in every other session.' },
];
const all = LINES.reduce((s, l) => s + l.tok, 0);
const show = (t) => t.split('`').map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x));

export default function InstructionFile() {
  const [picks, setPicks] = useState({});
  const done = Object.keys(picks).length;
  const now = LINES.reduce((s, l, i) => s + (picks[i] === undefined || l.a === 'keep' ? l.tok : l.a === 'move' ? 15 : 0), 0);
  const same = LINES.filter((l, i) => picks[i] === l.a).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">AGENTS.md</p><p class="case" aria-live="polite">{now.toLocaleString('en-US')} tokens in every session</p></div>
      <div class="p4-meter"><i class="b" style={{ width: `${(now / all) * 100}%` }} /></div>
      <ol class="p4-lines">
        {LINES.map((l, i) => (
          <li key={i} class={picks[i] ? `is-${l.a}` : ''}>
            <p>{show(l.t)}</p>
            {picks[i] ? <p class="p4-why"><strong>{ACTS.find((a) => a[0] === l.a)[1]}.</strong> {picks[i] !== l.a && <>You chose “{ACTS.find((a) => a[0] === picks[i])[1].toLowerCase()}”. </>}{show(l.why)}</p>
              : <div class="seg" role="group" aria-label={`Line ${i + 1}`}>{ACTS.map(([id, label]) => <button type="button" key={id} onClick={() => setPicks({ ...picks, [i]: id })}>{label}</button>)}</div>}
          </li>
        ))}
      </ol>
      {done === LINES.length && <p aria-live="polite"><strong>You agreed with us on {same} of {LINES.length}.</strong> The file went from {all.toLocaleString('en-US')} tokens to {now}. What is left are three things the agent could not have found out by looking.</p>}
    </figure>
  );
}
