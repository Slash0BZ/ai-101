import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { Trace, entries } from './parts.jsx';
import runs from '../../data/part7/loop.json';

const PHASES = ['The model reads everything so far', 'It asks for one tool', 'Ordinary code runs the tool', 'It answers, and the loop ends'];

export default function LoopStepper() {
  const [id, setId] = useState(runs[0].id);
  const [n, setN] = useState(0);
  const run = runs.find((r) => r.id === id);
  const all = entries(run.steps, run.answer);
  const last = n ? all[n - 1].kind : null;
  const phase = !n ? 0 : last === 'model' ? 1 : last === 'tool' ? 2 : 3;
  const calls = all.slice(0, n).filter((e) => e.kind !== 'tool').length;
  const read = run.steps.slice(0, calls).reduce((a, s) => a + s.in, 0);
  const done = n === all.length;
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="Job" value={id} onChange={(v) => { setId(v); setN(0); }} options={runs.map((r) => ({ value: r.id, label: r.tag }))} />
      <p class="tape small">{run.ask}</p>
      <ol class="loop">{PHASES.map((p, i) => <li key={p} class={i === phase ? 'on' : ''}>{p}</li>)}</ol>
      {n > 0 && <div aria-live="polite"><Trace steps={run.steps} answer={run.answer} upTo={n} /></div>}
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setN(done ? 0 : n + 1)}>{done ? 'Start again' : n ? 'Next step' : 'Start the agent'}</button>
        <p>{done ? run.note : n ? `The model has been called ${calls} ${calls === 1 ? 'time' : 'times'} and has read ${read.toLocaleString('en-US')} tokens in total.` : 'The model gets the request and a list of eight tools.'}</p>
      </div>
    </figure>
  );
}
