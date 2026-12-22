import { useState } from 'preact/hooks';
import lines from '../../data/part5/benchmarks.json';

const W = 640, H = 300, L = 40, R = 14, T = 14, B = 30;
const START = 2023.75, END = 2027;
const x = (d) => { const [y, m] = d.split('-').map(Number); return L + ((y + (m - 0.5) / 12 - START) / (END - START)) * (W - L - R); };
const y = (v) => T + (1 - v / 100) * (H - T - B);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const when = (d) => { const [yr, m] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${yr}`; };

/** Best published scores on four benchmarks over time. */
export default function Saturation() {
  const [b, setB] = useState(0);
  const [i, setI] = useState(lines[0].points.length - 1);
  const line = lines[b];
  const p = line.points[i];
  const choose = (k, j) => { setB(k); setI(j); };
  return (
    <figure class="lab not-content">
      <div class="kinds stages" role="group" aria-label="Benchmark">{lines.map((l, k) => <button type="button" key={l.name} class={k === b ? 'is-right' : ''} aria-pressed={k === b} onClick={() => choose(k, l.points.length - 1)}>{l.name}<small>{l.what}</small></button>)}</div>
      <svg class="p5-lines" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Scores over time">
        {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text x={L - 8} y={y(v) + 5} text-anchor="end">{v}</text></g>)}
        {[2024, 2025, 2026].map((v) => <text key={v} x={x(`${v}-01`)} y={H - 6} text-anchor="middle">{v}</text>)}
        {lines.map((l, k) => <polyline key={l.name} class={k === b ? 'on' : ''} points={l.points.map((q) => `${x(q.date)},${y(q.score)}`).join(' ')} />)}
        {line.points.map((q, j) => <circle key={q.date} class={j === i ? 'on' : ''} cx={x(q.date)} cy={y(q.score)} r={j === i ? 9 : 6} />)}
        {line.points.map((q, j) => <circle key={`h${q.date}`} class="hit" cx={x(q.date)} cy={y(q.score)} r="20" onClick={() => setI(j)} />)}
      </svg>
      <div class="p5-steps" role="group" aria-label="Points on this line">{line.points.map((q, j) => <button type="button" key={q.date} aria-pressed={j === i} onClick={() => setI(j)}>{q.score}%</button>)}</div>
      <p aria-live="polite"><strong>{when(p.date)}: {p.model}, {p.score}%.</strong> {line.about}</p>
    </figure>
  );
}
