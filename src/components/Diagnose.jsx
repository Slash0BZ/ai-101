import { useState } from 'preact/hooks';
import data from '../data/first-token.json';
import { pct, show } from './ui.jsx';

const KINDS = [
  { id: 'luck', label: 'Unlucky draw' },
  { id: 'belief', label: 'Wrong belief' },
  { id: 'blank', label: 'No idea' },
];
const CASES = [
  { id: 'canada', q: 'What is the capital of Canada?', got: 'Montreal', truth: 'Ottawa', kind: 'luck',
    why: 'Ottawa is the top token and the most common answer. The model leans the right way, and this one draw just went elsewhere. Lower the temperature and it’s fixed.' },
  { id: 'turkey', q: 'What is the capital of Turkey?', got: 'Istanbul', truth: 'Ankara', kind: 'belief',
    why: 'The model puts 77% on Istanbul. Lowering the temperature makes it worse: at zero it says Istanbul every single time. It needs the right fact in its context, or you need a better model.' },
  { id: 'sum', q: 'What is 17 + 28?', got: '31', truth: '45', kind: 'blank',
    why: 'Nothing scores above about 3%. The answers scatter because the model has no favorite at all, and no setting will help. Give it a calculator, or use a model that can add.' },
];

export default function Diagnose() {
  const [n, setN] = useState(0);
  const [ran, setRan] = useState(false);
  const [peek, setPeek] = useState(false);
  const [pick, setPick] = useState(null);
  const c = CASES[n];
  const d = data.dist[c.id];
  const go = (i) => { setN(i); setRan(false); setPeek(false); setPick(null); };
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Case {n + 1} of {CASES.length}</p></div>
      <p class="tape small"><span>{c.q}</span> <mark class="new">{c.got}</mark></p>
      <p class="sub">The right answer is {c.truth}. All you have so far is one wrong answer. Gather some evidence, then decide.</p>
      <div class="evidence">
        <button type="button" class="go" onClick={() => setRan(true)} disabled={ran}>Ask 20 more times</button>
        <button type="button" class="go" onClick={() => setPeek(true)} disabled={peek}>Look at the scores</button>
      </div>
      {ran && <ul class="answers" aria-label="Twenty recorded answers">{data.runs[c.id].map((a, i) => <li key={i} class={a.startsWith(c.truth) ? 'ok' : ''} style={{ animationDelay: `${i * 45}ms` }}>{a ? a.slice(0, 16) : '(blank)'}</li>)}</ul>}
      {peek && <div class="bars">{d.tokens.slice(0, 5).map((t, i) => <div class="bar" key={t}><code>{show(t)}</code><span class="track"><span style={{ width: `${d.byT['1.0'][i] * 100}%` }} /></span><b>{pct(d.byT['1.0'][i])}</b></div>)}</div>}
      <div class="kinds" role="group" aria-label="Your diagnosis">
        {KINDS.map((k) => <button type="button" key={k.id} disabled={(!ran && !peek) || pick !== null} class={pick ? (k.id === c.kind ? 'is-right' : k.id === pick ? 'is-wrong' : 'is-off') : ''} onClick={() => setPick(k.id)}>{k.label}</button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.kind ? 'Right.' : `The answer is \u201c${KINDS.find((k) => k.id === c.kind).label}\u201d.`}</strong> {c.why}</p>
        <button type="button" class="go" onClick={() => go((n + 1) % CASES.length)}>{n === CASES.length - 1 ? 'Start again' : 'Next case'}</button></div>}
    </figure>
  );
}
