import { useState } from 'preact/hooks';

const LEVELS = [
  { id: 'ban', name: 'Prohibited', rule: 'Not allowed in the EU at all.' },
  { id: 'high', name: 'High risk', rule: 'Allowed, with duties such as documentation, testing, logs and human oversight. For uses like this they apply from 2 December 2027.' },
  { id: 'tell', name: 'Transparency', rule: 'Allowed. People must be told, since 2 August 2026.' },
  { id: 'low', name: 'Minimal risk', rule: 'Allowed, with no extra duties under this law.' },
];
const USES = [
  { use: 'A help assistant chats with students about campus rules.', is: 'tell', why: 'People must know that they are talking to an AI system, unless it is obvious.' },
  { use: 'A model ranks applications and suggests whom to admit.', is: 'high', why: 'Deciding on access to education is on the law\u2019s high-risk list. The model is the same as in the help assistant. The use is what changed.' },
  { use: 'A camera system reads students\u2019 emotions during lectures.', is: 'ban', why: 'Reading emotions at school or at work is prohibited, apart from medical and safety uses.' },
  { use: 'A filter sorts spam out of the help desk inbox.', is: 'low', why: 'Most AI systems are of this kind.' },
  { use: 'Software watches an online exam and flags possible cheating.', is: 'high', why: 'Monitoring students during tests is named in the high-risk list.' },
  { use: 'The press office publishes a realistic AI video of the president giving a speech they never gave.', is: 'tell', why: 'This is a deepfake, and it must be labeled as one.' },
];

export default function RiskSort() {
  const [n, setN] = useState(0);
  const [picks, setPicks] = useState({});
  const u = USES[n];
  const pick = picks[n];
  const done = Object.keys(picks).length;
  const right = USES.filter((x, i) => picks[i] === x.is).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Which level of the EU AI Act?</p><p class="case">{done ? `${right} of ${done} right` : `${USES.length} uses`}</p></div>
      <p class="tape small">{u.use}</p>
      <div class="kinds">
        {LEVELS.map((l) => <button type="button" key={l.id} disabled={Boolean(pick)} class={pick ? (l.id === u.is ? 'is-right' : l.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPicks({ ...picks, [n]: l.id })}>{l.name}</button>)}
      </div>
      <div class="p9-tall" aria-live="polite">{pick && <p><strong>{LEVELS.find((l) => l.id === u.is).name}.</strong> {u.why} {LEVELS.find((l) => l.id === u.is).rule}</p>}</div>
      <div class="lab-foot">
        <button type="button" class="go" disabled={!pick || n === USES.length - 1} onClick={() => setN(n + 1)}>Next use</button>
        <p>{done === USES.length ? 'All six could run on the same model. The law looks at what it is used for.' : `Use ${n + 1} of ${USES.length}`}</p>
      </div>
    </figure>
  );
}
