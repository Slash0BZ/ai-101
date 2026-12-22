import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

// Nine requests, waiting in line, and how many tokens each one writes.
const JOBS = [3, 12, 5, 2, 9, 4, 7, 3, 6];

function plan(slots, continuous) {
  const rows = Array.from({ length: slots }, () => []);
  const free = Array(slots).fill(0);
  if (continuous) {
    JOBS.forEach((n, j) => { const s = free.indexOf(Math.min(...free)); rows[s].push({ j, n, at: free[s] }); free[s] += n; });
  } else {
    let t = 0;
    for (let i = 0; i < JOBS.length; i += slots) {
      const group = JOBS.slice(i, i + slots);
      group.forEach((n, s) => rows[s].push({ j: i + s, n, at: t }));
      t += Math.max(...group);
    }
    free.fill(t);
  }
  const end = Math.max(...free);
  return { rows, end, used: JOBS.reduce((a, b) => a + b, 0) / (end * slots) };
}

export default function Batching() {
  const [slots, setSlots] = useState(3);
  const [cont, setCont] = useState(false);
  const { rows, end, used } = plan(slots, cont);
  const longest = 51;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Batching" options={[{ value: false, label: 'Static batches' }, { value: true, label: 'Continuous batching' }]} value={cont} onChange={setCont} /></div>
      <Slider label="Requests at once" min={1} max={5} step={1} value={slots} onInput={setSlots} />
      <div class="p8-gantt" role="img" aria-label={`Nine requests finish after ${end} steps`}>
        {rows.map((r, i) => <div key={i} style={{ '--end': `${(end / longest) * 100}%` }}>{r.map((x) => <span key={x.j} style={{ left: `${(x.at / longest) * 100}%`, width: `calc(${(x.n / longest) * 100}% - 2px)` }}>{x.j + 1}</span>)}</div>)}
      </div>
      <p aria-live="polite"><strong>All nine are done after {end} steps.</strong> The GPU's places were {Math.round(used * 100)}% full. {cont ? 'When a request finishes, the next one takes its place at the following step.' : slots === 1 ? 'With one request at a time, everyone else waits in line.' : 'Short requests finish early, and their places stay empty until the longest one is done.'}</p>
    </figure>
  );
}
