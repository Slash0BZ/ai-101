import { useState } from 'preact/hooks';
import speed from '../../data/part8/speed.json';

export default function BatchSpeed() {
  const rows = speed.batch;
  const [n, setN] = useState(rows.length - 1);
  const max = Math.max(...rows.map((r) => r.total));
  const r = rows[n];
  return (
    <figure class="lab not-content">
      <div class="p8-cols" role="group" aria-label="Requests at once">
        {rows.map((x, i) => (
          <button type="button" key={x.n} aria-pressed={i === n} onClick={() => setN(i)} aria-label={`${x.n} at once: ${x.total} tokens a second in total, ${x.each} each`}>
            <output>{x.total}</output><i style={{ height: `${(x.total / max) * 9}rem` }}><u style={{ height: `${(x.each / x.total) * 100}%` }} /></i><b>{x.n}</b>
          </button>
        ))}
      </div>
      <p class="legend"><span><i class="p8-w" />all requests together</span><span><i class="new" />one request</span></p>
      <p aria-live="polite"><strong>{r.n} at once:</strong> {r.total} tokens a second in total, {r.each} for each person. {n > 0 && `That is ${(r.total / rows[0].total).toFixed(1)} times the output of the same machine, and each answer comes at ${Math.round((r.each / rows[0].each) * 100)}% of the speed.`}</p>
      <figcaption>Tokens a second, by requests served at once</figcaption>
    </figure>
  );
}
