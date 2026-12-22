import { useState } from 'preact/hooks';
import data from '../../data/part2/base.json';
import { Seg } from '../ui.jsx';

export default function BaseTuned() {
  const [i, setI] = useState(0);
  const [k, setK] = useState('pt');
  const [n, setN] = useState(0);
  const q = data[i];
  return (
    <figure class="lab not-content">
      <div class="p2-chips" role="group" aria-label="Request">{data.map((x, j) => <button type="button" key={x.id} aria-pressed={j === i} onClick={() => { setI(j); setN(0); }}>{x.short}</button>)}</div>
      <Seg label="Model" options={[{ value: 'pt', label: 'After pretraining' }, { value: 'it', label: 'After post-training' }]} value={k} onChange={(v) => { setK(v); setN(0); }} />
      <div class="chat">
        <p class="says">{q.q}</p>
        <p class="says bot p2-out" aria-live="polite">{q[k][n]}</p>
      </div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setN((n + 1) % q[k].length)}>Run it again</button>
        <p>{q.note[k]}</p>
      </div>
    </figure>
  );
}
