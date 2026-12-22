import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

const TASKS = [{ n: 1, label: '1 step' }, { n: 5, label: '5 steps' }, { n: 20, label: '20 steps' }];
const X = (p) => 60 + ((p - 0.5) / 0.5) * 510;
const Y = (v) => 250 - v * 220;

export default function Emerge() {
  const [p, setP] = useState(0.7);
  return (
    <figure class="lab not-content">
      <Slider label="Chance of getting one step right" min={0.5} max={1} step={0.01} value={p} onInput={setP} format={(v) => `${Math.round(v * 100)}%`} />
      <svg class="p2-chart" viewBox="-24 0 624 285" role="img" aria-label="Chance of a fully right answer against the chance of one right step, for tasks of 1, 5 and 20 steps">
        {[0, 0.5, 1].map((v) => <g key={v}><line class="grid" x1="60" x2="570" y1={Y(v)} y2={Y(v)} /><text x="50" y={Y(v) + 5} text-anchor="end">{v * 100}%</text></g>)}
        {TASKS.map((t, i) => <polyline key={t.n} class={`c${i}`} points={Array.from({ length: 51 }, (_, k) => 0.5 + k / 100).map((q) => `${X(q)},${Y(q ** t.n)}`).join(' ')} />)}
        <line class="now" x1={X(p)} x2={X(p)} y1={Y(1)} y2={Y(0)} />
        {TASKS.map((t) => <circle key={t.n} cx={X(p)} cy={Y(p ** t.n)} r="8" />)}
        <text x="315" y="280" text-anchor="middle">Chance of getting one step right</text>
      </svg>
      <div class="p2-trio" aria-live="polite">{TASKS.map((t) => <p class="p2-big" key={t.n}><small>Task with {t.label}</small>{(p ** t.n) >= 0.01 || p ** t.n === 0 ? `${Math.round(p ** t.n * 100)}%` : 'under 1%'}</p>)}</div>
    </figure>
  );
}
