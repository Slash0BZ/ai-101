import { useState } from 'preact/hooks';
import { Slider } from './ui.jsx';

// List prices in dollars per million tokens, checked on December 22, 2026.
const TIERS = [
  { name: 'Small', inp: 0.1, out: 0.5 },
  { name: 'Middle', inp: 2, out: 10 },
  { name: 'Largest', inp: 8, out: 40 },
];
const DAY = [100, 300, 1000, 3000, 10000, 30000, 100000];
const IN = [200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
const OUT = [20, 50, 100, 200, 500, 1000, 2000];
const n = (v) => v.toLocaleString('en-US');
const money = (v) => (v >= 100 ? `$${n(Math.round(v))}` : `$${v.toFixed(2)}`);

export default function Bill() {
  const [d, setD] = useState(3);
  const [i, setI] = useState(3);
  const [o, setO] = useState(2);
  const cost = TIERS.map((t) => (30 * DAY[d] * (IN[i] * t.inp + OUT[o] * t.out)) / 1e6);
  const share = (IN[i] * 0.1) / (IN[i] * 0.1 + OUT[o] * 0.5);
  return (
    <figure class="lab not-content">
      <div class="sliders">
        <Slider label="Questions a day" min={0} max={DAY.length - 1} step={1} value={d} onInput={setD} format={(v) => n(DAY[v])} />
        <Slider label="Tokens read per question" min={0} max={IN.length - 1} step={1} value={i} onInput={setI} format={(v) => n(IN[v])} />
        <Slider label="Tokens written per answer" min={0} max={OUT.length - 1} step={1} value={o} onInput={setO} format={(v) => n(OUT[v])} />
      </div>
      <div class="bill" aria-live="polite">
        {TIERS.map((t, k) => <div key={t.name}><p>{t.name} model</p><strong>{money(cost[k])}</strong><p class="sub">a month, at ${t.inp.toFixed(2)} in and ${t.out.toFixed(2)} out per million tokens</p></div>)}
      </div>
      <figcaption>{Math.round(share * 100)}% of this bill is for reading and {100 - Math.round(share * 100)}% is for writing.</figcaption>
    </figure>
  );
}
