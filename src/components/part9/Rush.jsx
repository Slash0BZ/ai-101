import { useMemo, useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

const PLANS = [
  { id: 'none', name: 'Show an error' },
  { id: 'now', name: 'Retry at once' },
  { id: 'wait', name: 'Wait, then retry' },
  { id: 'queue', name: 'Queue' },
];
const END = 60;

/** People arrive over ten seconds. The provider accepts `limit` calls a second and refuses the rest. */
function simulate(plan, people, limit) {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const list = Array.from({ length: people }, (_, i) => { const t = Math.floor((i * 10) / people); return { came: t, next: t, tries: 0, done: null, out: false }; });
  const sent = Array(END).fill(0);
  let refused = 0;
  for (let t = 0; t < END; t += 1) {
    let due = list.filter((p) => p.done === null && !p.out && p.next <= t);
    if (plan === 'queue') due = due.slice(0, limit);
    // Whoever's call lands first in this second gets in.
    else due = due.map((p) => [random(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    sent[t] = due.length;
    due.forEach((p, i) => {
      p.tries += 1;
      if (i < limit) { p.done = t - p.came; return; }
      refused += 1;
      if (plan === 'none') p.out = true;
      if (plan === 'now') { p.next = t + 1; if (p.tries >= 3) p.out = true; }
      if (plan === 'wait') { p.next = t + 1 + Math.floor(random() * 2 ** p.tries * 1.5); if (p.tries >= 6) p.out = true; }
    });
  }
  return { list, sent, refused };
}

export default function Rush() {
  const [plan, setPlan] = useState('none');
  const [people, setPeople] = useState(100);
  const limit = 5;
  const r = useMemo(() => simulate(plan, people, limit), [plan, people]);
  const served = r.list.filter((p) => p.done !== null);
  const worst = served.reduce((m, p) => Math.max(m, p.done), 0);
  const top = Math.max(12, ...r.sent) + 1;
  return (
    <figure class="lab not-content">
      <Seg label="What your server does when a call is refused" options={PLANS.map((p) => ({ value: p.id, label: p.name }))} value={plan} onChange={setPlan} />
      <Slider label="Students asking within ten seconds" min={20} max={160} step={20} value={people} onInput={setPeople} />
      <div class="p9-people" role="img" aria-label={`${served.length} of ${people} students got an answer`}>
        {r.list.map((p, i) => <i key={i} class={p.done === null ? 'lost' : p.done < 5 ? 'fast' : 'slow'} />)}
      </div>
      <div class="legend p9-legend"><span><i class="fast" />Answer started within 5 seconds</span><span><i class="slow" />Waited longer</span><span><i class="lost" />Got an error</span></div>
      <div>
        <p class="case">Calls sent to the provider each second</p>
        <div class="p9-secs" style={{ '--limit': limit / top }} role="img" aria-label={`Calls per second over ${END} seconds, against a limit of ${limit}`}>
          {r.sent.map((s, t) => <span key={t}><i style={{ height: `${(Math.max(0, s - limit) / top) * 100}%` }} /><b style={{ height: `${(Math.min(s, limit) / top) * 100}%` }} /></span>)}
        </div>
        <div class="p9-axis"><small>0 s</small><small>Line: the limit, {limit} a second</small><small>{END} s</small></div>
      </div>
      <p aria-live="polite"><strong>{served.length} of {people} students got an answer.</strong> {worst ? `The longest wait was ${worst} seconds.` : 'Nobody had to wait.'} The provider refused {r.refused} calls.</p>
    </figure>
  );
}
