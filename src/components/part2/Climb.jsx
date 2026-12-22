import { useState } from 'preact/hooks';
import data from '../../data/part2/layers.json';
import { Slider, pct } from '../ui.jsx';

const NAMES = ['The capital of Australia is', 'The opposite of hot is', 'Maya put the milk back in the', 'The capital of France is'];
const leads = data.map((d) => d.rows.map((r) => r[0][0]));

export default function Climb() {
  const [p, setP] = useState(0);
  const [l, setL] = useState(8);
  const rows = data[p].rows;
  // The slider also shows where the leading word changes.
  const bands = [];
  leads[p].forEach((w, i) => { const b = bands[bands.length - 1]; if (b && b.w === w) b.n += 1; else bands.push({ w, n: 1, from: i }); });
  const here = bands.find((b) => l >= b.from && l < b.from + b.n);
  return (
    <figure class="lab not-content">
      <label class="pick">Text so far
        <select value={p} onChange={(e) => setP(Number(e.currentTarget.value))}>{NAMES.map((n, i) => <option value={i} key={n}>{n} …</option>)}</select>
      </label>
      <Slider label="After layer" min={0} max={36} step={1} value={l} onInput={setL} format={(v) => (v === 0 ? 'none' : `${v} of 36`)} />
      <div class="p2-bands" aria-hidden="true">{bands.map((b) => <span key={b.from} class={`${b === here ? 'on' : ''} ${b.w.trim().length > b.n ? 'tight' : ''}`} style={{ flexGrow: b.n }}>{b.n > 3 ? b.w.trim() : ''}</span>)}</div>
      <div class="bars" aria-live="polite">{rows[l].map(([w, s], i) => <div class={`bar ${i === 0 ? 'on' : ''}`} key={i}><code>{w.trim()}</code><span class="track"><span style={{ width: `${Math.max(s * 100, 0.4)}%` }} /></span><b>{pct(s)}</b></div>)}</div>
    </figure>
  );
}
