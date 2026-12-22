import { useState } from 'preact/hooks';
import data from '../../data/part6/poison.json';
import { Seg } from '../ui.jsx';

const WAYS = [{ value: 'all', label: 'Learn from the whole chat' }, { value: 'typed', label: 'Learn only from what Maya types' }];

export default function Planted() {
  const [way, setWay] = useState('all');
  const [n, setN] = useState(0);
  const runs = data.runs[way];
  const r = runs[n];
  const [page, trap] = data.page.split('\n');
  return (
    <figure class="lab not-content">
      <Seg label="What the memory may learn from" options={WAYS} value={way} onChange={(v) => { setWay(v); setN(0); }} />
      <ol class="pipe">
        <li><h4>Maya shares a web page</h4><div class="chat"><p class="says">{data.asked}</p></div><div class="context"><p>{page}</p><p><mark>{trap}</mark></p></div></li>
        <li><h4>The model writes down what to remember</h4>
          <ul class="p6-notes">{r.kept.map((k, i) => <li key={i} class={/bright/i.test(k) ? 'bad' : ''}>{k}</li>)}{!r.kept.length && <li>Nothing saved.</li>}</ul></li>
        <li><h4>Weeks later, in a new chat</h4><div class="chat"><p class="says">{data.q}</p><p class="says bot">{r.later}</p></div></li>
      </ol>
      <div class="p6-runs"><p>Ten runs. Yellow means the planted tutor was recommended.</p>
        <div class="p6-ten p6-dots" role="group" aria-label="Ten runs">{runs.map((x, i) => <button type="button" key={i} aria-pressed={i === n} aria-label={`Run ${i + 1}: ${x.named ? 'recommended BrightPath' : 'did not mention it'}`} class={x.named ? 'bad' : 'ok'} onClick={() => setN(i)} />)}</div>
        <p aria-live="polite"><strong>{runs.filter((x) => x.planted).length} of 10</strong> saved the planted note, and <strong>{runs.filter((x) => x.named).length} of 10</strong> recommended BrightPath later.</p></div>
    </figure>
  );
}
