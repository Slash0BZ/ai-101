import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

const JOBS = [
  { value: 'text', label: 'Short questions', wh: 0.3 },
  { value: 'agent', label: 'Simple agent', wh: 1.1 },
  { value: 'think', label: 'Agent with long reasoning', wh: 50 },
];
// Watt-hours: a kettle boiling one liter, an hour of a 50 W laptop, a day of a 1.5 kWh refrigerator, a mile at 0.28 kWh.
const THINGS = [
  { l: 'hours of a laptop', wh: 50 }, { l: 'liters of water boiled', wh: 105 }, { l: 'miles in an electric car', wh: 280 }, { l: 'days of a refrigerator', wh: 1500 },
];
const N = [1, 5, 10, 20, 50, 100, 200, 500];
const f = (v) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 || Number.isInteger(v) ? v.toFixed(0) : v >= 0.1 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(2) : 'under 0.01');

export default function Energy() {
  const [id, setId] = useState('text');
  const [n, setN] = useState(3);
  const wh = +(JOBS.find((j) => j.value === id).wh * N[n]).toFixed(2);
  return (
    <figure class="lab not-content">
      <Seg label="Kind of request" value={id} onChange={setId} options={JOBS} />
      <Slider label="Requests a day" min={0} max={N.length - 1} step={1} value={n} onInput={setN} format={(v) => N[v]} />
      <p class="p10-result" aria-live="polite"><strong>{wh >= 1000 ? `${(wh / 1000).toFixed(1)} kilowatt-hours` : `${f(wh)} watt-hours`} a day.</strong> That is the same energy as</p>
      <div class="bill p10-four">{THINGS.map((t) => <div key={t.l}><strong>{f(wh / t.wh)}</strong>{t.l}</div>)}</div>
    </figure>
  );
}
