import { useState } from 'preact/hooks';
import data from '../data/invented.json';
import { Seg } from './ui.jsx';

export default function AskAgain() {
  const [id, setId] = useState(data[0].id);
  const [n, setN] = useState(1);
  const d = data.find((x) => x.id === id);
  return (
    <figure class="lab not-content">
      <Seg label="Question" options={data.map((x) => ({ value: x.id, label: x.label }))} value={id} onChange={(v) => { setId(v); setN(1); }} />
      <p class="tape small">{d.q}</p>
      <ol class="again">{d.runs.slice(0, n).map((r, i) => <li key={i} class={i === n - 1 ? 'latest' : ''}>{r}</li>)}</ol>
      <div class="lab-foot">
        <button type="button" class="go" disabled={n === d.runs.length} onClick={() => setN(n + 1)}>Ask again</button>
        <p aria-live="polite">{n < 3 ? 'Ask a few more times and compare the details.' : d.note}</p>
      </div>
    </figure>
  );
}
