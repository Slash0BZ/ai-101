import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { Switch, Trace } from './parts.jsx';
import data from '../../data/part7/harness.json';

const PARTS = {
  retry: ['Retry', 'Repeats a failed tool call once, before the model hears about it'],
  rule: ['Hook', 'Code that refuses any drop that leaves fewer than 12 credits'],
  person: ['Approval', 'Maya must approve every change to her record'],
  check: ['Final check', 'Shows the model the records before it may finish'],
};

export default function HarnessLab() {
  const [id, setId] = useState(data[0].id);
  const [on, setOn] = useState([]);
  const job = data.find((j) => j.id === id);
  const run = job.runs[job.parts.filter((p) => on.includes(p)).join('+')];
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="Job" value={id} onChange={(v) => { setId(v); setOn([]); }} options={data.map((j) => ({ value: j.id, label: j.tag }))} />
      <div class="chat"><p class="says">{job.ask}</p></div>
      {job.twist && <p class="sub">{job.twist}</p>}
      <div class="p7-switches">{job.parts.map((p) => <Switch key={p} label={PARTS[p][0]} hint={PARTS[p][1]} on={on.includes(p)} onChange={(v) => setOn(v ? [...on, p] : on.filter((x) => x !== p))} />)}</div>
      <div class={`check ${run.ok ? '' : 'no'}`} aria-live="polite"><span>{run.ok ? '\u2713' : '\u2715'}</span><p><strong>{run.verdict}</strong> {run.why}</p></div>
      <details class="p7-more"><summary>Read the whole run, {run.steps.length} model calls</summary><Trace steps={run.steps} answer={run.answer} /></details>
    </figure>
  );
}
