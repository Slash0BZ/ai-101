import { useState } from 'preact/hooks';

const LINES = [
  { t: 'Run the tests with npm test -- --unit. The full suite needs a database.', keep: true, why: 'The agent cannot guess this, and it needs it in almost every task.' },
  { t: 'Write clean, readable, high-quality code.', keep: false, why: 'It changes nothing. The agent already tries to, and you cannot check whether it did.' },
  { t: 'Amounts are stored in cents, as whole numbers. Never use floats for money.', keep: true, why: 'A rule of this project that is easy to break and expensive to miss.' },
  { t: 'The project has the folders src, tests, docs and scripts.', keep: false, why: 'One command shows this, and the line goes stale the day someone adds a folder.' },
  { t: 'Never edit files in generated/. Change schema.yml and run make schema.', keep: true, why: 'Without it the agent will edit the generated file, and the next build will erase its work.' },
  { t: 'The 40-page style guide, pasted in full.', keep: false, why: 'Every task would pay for it in tokens and attention. Link to it, turn it into a skill, or let a formatter enforce it.' },
];

export default function AgentsMd() {
  const [pick, setPick] = useState({});
  const done = Object.keys(pick).length;
  return (
    <figure class="lab p7-fig not-content">
      <div class="lab-top"><p class="case">Keep the line or cut it?</p><p class="case">{done} of {LINES.length}</p></div>
      <ul class="p7-jobs">
        {LINES.map((l, i) => (
          <li key={i} class={done && i in pick ? (l.keep ? 'kept' : 'cut') : ''}><p><code>{l.t}</code></p>
            <div class="kinds p7-pair" role="group" aria-label={l.t}>{[[true, 'Keep'], [false, 'Cut']].map(([v, n]) => <button type="button" key={n} disabled={i in pick} class={i in pick ? (v === l.keep ? 'is-right' : v === pick[i] ? 'is-wrong' : '') : ''} onClick={() => setPick({ ...pick, [i]: v })}>{n}</button>)}</div>
            {i in pick && <p class="sub" aria-live="polite">{l.why}</p>}</li>
        ))}
      </ul>
    </figure>
  );
}
