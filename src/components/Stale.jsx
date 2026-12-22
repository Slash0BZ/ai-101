import { useState } from 'preact/hooks';
import data from '../data/stale.json';
import { Seg } from './ui.jsx';

const { from, to, marks, asks } = data;
const at = (when) => `${((when - from) / (to - from)) * 100}%`;

export default function Stale() {
  const [id, setId] = useState(asks[0].id);
  const [n, setN] = useState(0);
  const a = asks.find((x) => x.id === id);
  const named = a.runs[n].match(/3\.\d+/)?.[0];
  return (
    <figure class="lab not-content">
      <div class="years" role="img" aria-label="Timeline of some Python versions. 3.6 came out in December 2016, 3.8 in October 2019, 3.12 in October 2023 and 3.15 in October 2026. We asked in December 2026.">
        {marks.map((m) => <span key={m.label} class={`${m.kind ?? ''} ${m.label === named ? 'named' : ''}`} style={{ left: at(m.at) }}><b>{m.label}</b><i>{m.date}</i></span>)}
      </div>
      <Seg label="What we send with the question" options={asks.map((x) => ({ value: x.id, label: x.label }))} value={id} onChange={(v) => { setId(v); setN(0); }} />
      <div class="chat"><p class="says">{a.sent}</p><p class="says bot">{a.runs[n]}</p></div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setN((n + 1) % a.runs.length)}>Ask again</button>
        <p aria-live="polite"><strong>{a.right} of {a.runs.length} right.</strong> {a.note}</p>
      </div>
    </figure>
  );
}
