import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part4/extract.json';

const MODES = [
  { id: 'ask', label: 'Just ask' },
  { id: 'keys', label: 'Name the keys' },
  { id: 'strict', label: 'Enforce a schema' },
  { id: 'nulls', label: 'Allow null' },
  { id: 'large', label: 'Larger model' },
];
const TESTS = [['p', 'Parses as JSON'], ['f', 'Has the right shape'], ['r', 'Has the right values']];

export default function JsonModes() {
  const [mode, setMode] = useState('ask');
  const [m, setM] = useState(0);
  const [k, setK] = useState(0);
  const msg = data.messages[m];
  const runs = data.runs[mode][msg.id];
  const run = runs[k];
  const all = data.messages.flatMap((x) => data.runs[mode][x.id]);
  return (
    <figure class="lab not-content">
      <Seg label="How we asked" options={MODES.map((x) => ({ value: x.id, label: x.label }))} value={mode} onChange={setMode} />
      <div class="p4-tests" aria-live="polite">
        {TESTS.map(([id, label]) => { const v = all.filter((x) => x[id]).length; return (
          <div key={id}><p>{label}</p><span class="p4-meter"><i class="b" style={{ width: `${(v / all.length) * 100}%` }} /></span><b>{v} of {all.length}</b></div>); })}
      </div>
      <Seg label="Message" options={data.messages.map((x, i) => ({ value: i, label: x.label }))} value={m} onChange={setM} />
      <div class="chat"><p class="says">{msg.text}</p></div>
      <pre class="p4-code tall">{run.a}</pre>
      <div class="lab-foot">
        <div class="seg" role="group" aria-label="Run">{runs.map((r, i) => <button type="button" key={i} aria-pressed={i === k} aria-label={`Run ${i + 1}`} onClick={() => setK(i)}>{r.r ? '\u2713' : '\u2715'}</button>)}</div>
        <p>{!run.p ? 'A program that expects JSON would crash here.' : !run.f ? 'Valid JSON, but the keys or types are not the ones your code reads.' : !run.r ? <>The shape is right and a value is wrong. It should be <code>{msg.want}</code></> : 'Everything is right.'}</p>
      </div>
    </figure>
  );
}
