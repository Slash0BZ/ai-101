import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { Dots } from './parts.jsx';
import data from '../../data/part7/specs.json';

const LEVELS = [['short', 'One sentence'], ['rules', '+ the policy'], ['spec', '+ edge cases'], ['tests', '+ tests to run']];

export default function SpecBoard() {
  const [l, setL] = useState('short');
  const [n, setN] = useState(0);
  const x = data.levels[l];
  const whole = x.runs.filter((r) => r.ok.every(Boolean)).length;
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="What the model is told" value={l} onChange={setL} options={LEVELS.map(([value, label]) => ({ value, label }))} />
      <div class="context p7-spec">{data.parts.slice(0, { short: 1, rules: 2 }[l] || 3).map((p, i) => <p key={i} class={i && i === ({ rules: 1, spec: 2 }[l]) ? 'new' : ''}>{p}</p>)}{l === 'tests' && <p class="new">The eight checks below run after each version. Failures go back to the model, at most twice.</p>}</div>
      <div class="p7-table dots plain">{data.checks.map((c, i) => <div key={c}><span>{c}</span><Dots n={x.runs.filter((r) => r.ok[i]).length} on="programs pass" /></div>)}</div>
      <div class="p7-big" aria-live="polite"><strong>{whole}<small> of 10</small></strong><p>programs pass all eight checks.</p></div>
      <details class="p7-more"><summary>Read the programs</summary>
        <Slots n={n} runs={x.runs} onPick={setN} /><pre class="p7-code">{x.runs[n].code}</pre></details>
    </figure>
  );
}

function Slots({ n, runs, onPick }) {
  return <div class="p7-slots" role="group" aria-label="Ten programs">{runs.map((r, i) => <button type="button" key={i} aria-pressed={i === n} class={r.ok.every(Boolean) ? 'ok' : ''} aria-label={`Program ${i + 1}, ${r.ok.filter(Boolean).length} of 8 checks pass`} onClick={() => onPick(i)}>{r.ok.filter(Boolean).length}</button>)}</div>;
}
