import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

// Prices in dollars per million tokens, blended at two tokens read for each one written.
const APIS = [
  { name: 'Gemma 4 31B, hosted', in: 0.13, out: 0.4 },
  { name: 'Claude Haiku 5.5', in: 0.1, out: 0.5 },
  { name: 'Claude Sonnet 5.6', in: 2, out: 10 },
  { name: 'Claude Fable 5.2', in: 8, out: 40 },
].map((a) => ({ ...a, price: (2 * a.in + a.out) / 3 }));
const GPUS = [
  { value: 3.38, label: 'H100, $3.38' },
  { value: 4.8, label: 'H200, $4.80' },
  { value: 9.59, label: 'B200, $9.59' },
];
const money = (n) => (n < 1 ? `$${n.toFixed(2)}` : n < 10 ? `$${n.toFixed(1)}0` : `$${Math.round(n).toLocaleString('en-US')}`);
const at = (p) => ((Math.log10(p) + 1) / 3) * 100; // $0.10 to $100 on a log scale

export default function BreakEven() {
  const [hour, setHour] = useState(3.38);
  const [speed, setSpeed] = useState(1260);
  const [busy, setBusy] = useState(100);
  const own = hour / ((speed * 3600 * (busy / 100)) / 1e6);
  const beaten = APIS.filter((a) => own < a.price);
  return (
    <figure class="lab not-content">
      <Seg label="GPU and price per hour" options={GPUS} value={hour} onChange={setHour} />
      <div class="sliders">
        <Slider label="Tokens a second when busy" min={200} max={10000} step={20} value={speed} onInput={setSpeed} format={(v) => v.toLocaleString('en-US')} />
        <Slider label="Share of the day it is busy" min={2} max={100} step={1} value={busy} onInput={setBusy} format={(v) => `${v}%`} />
      </div>
      <div class="p8-scale">
        <div class="p8-over"><span class="p8-own" style={{ left: `${Math.max(0, Math.min(100, at(own)))}%` }}><b>Your GPU: {money(own)}</b></span></div>
        {APIS.map((a) => (
          <p key={a.name} class={own < a.price ? 'dear' : ''}><span>{a.name}</span><u><i style={{ left: `${at(a.price)}%` }} /></u><b>{money(a.price)}</b></p>
        ))}
        <div class="p8-axis">{[0.1, 1, 10, 100].map((p) => <small key={p} style={{ left: `${at(p)}%` }}>{p < 1 ? '$0.10' : `$${p}`}</small>)}</div>
      </div>
      <p aria-live="polite">{money(own)} per million tokens, or {money(hour * 730)} a month whether anyone uses it or not. {beaten.length === APIS.length ? 'At this load your GPU is cheaper than all four.' : beaten.length ? <>That is cheaper than <strong>{beaten.map((a) => a.name).join(' and ')}</strong>, if your model does the job as well.</> : 'All four hosted prices are lower.'}</p>
      <figcaption>Dollars per million tokens, on a scale where each step is ten times the last.</figcaption>
    </figure>
  );
}
