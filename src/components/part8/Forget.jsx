import { useState } from 'preact/hooks';
import data from '../../data/part8/forget.json';
import { Seg } from '../ui.jsx';

const { models, questions, totals } = data;

export default function Forget() {
  const [m, setM] = useState(models.length - 1);
  const [q, setQ] = useState(data.first ?? 0);
  const model = models[m];
  const a = model.answers[q];
  const bar = (label, v, n) => <div><b>{label}</b><span class="track"><span style={{ width: `${(v / n) * 100}%` }} /></span><output>{v} of {n}</output></div>;
  return (
    <figure class="lab not-content">
      <Seg label="Version of the model" options={models.map((x, i) => ({ value: i, label: x.name }))} value={m} onChange={setM} />
      <p class="sub">{model.about}</p>
      <div class="p8-two">{bar('Sort messages, the new task', model.sort, totals.sort)}{bar('Simple questions, not trained', model.general, totals.general)}</div>
      <label class="pick">Ask it something else<select value={q} onChange={(e) => setQ(Number(e.currentTarget.value))}>{questions.map((x, i) => <option key={i} value={i}>{x}</option>)}</select></label>
      <div class="chat"><p class="says">{questions[q]}</p><p class="says bot">{a.t || '(empty)'}</p></div>
    </figure>
  );
}
