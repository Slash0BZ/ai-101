import { useState } from 'preact/hooks';
import data from '../../data/part2/loss.json';
import { Slider } from '../ui.jsx';

const pts = data.sizes.map((s) => ({ name: s.name, p: s.params, y: s.course.loss }));
const X = (p) => 90 + ((Math.log10(p) - 8) / 1.35) * 470;
const Y = (v) => 30 + ((4 - v) / 0.7) * 220;
const last = pts[3];

export default function ScaleLine() {
  const [g, setG] = useState(3.9);
  const [open, setOpen] = useState(false);
  const off = Math.abs(g - last.y);
  return (
    <figure class="lab not-content">
      <p class="case">Three sizes of GPT-2 read the same text. What loss will the largest one get?</p>
      <svg class="p2-chart" viewBox="0 0 600 300" role="img" aria-label="Loss against model size, with size on a scale where each step is a multiplication">
        {[3.4, 3.6, 3.8, 4].map((v) => <g key={v}><line class="grid" x1="70" x2="580" y1={Y(v)} y2={Y(v)} /><text x="58" y={Y(v) + 5} text-anchor="end">{v.toFixed(1)}</text></g>)}
        <polyline points={pts.slice(0, open ? 4 : 3).map((q) => `${X(q.p)},${Y(q.y)}`).join(' ')} />
        {pts.slice(0, open ? 4 : 3).map((q) => <circle key={q.name} cx={X(q.p)} cy={Y(q.y)} r="8" />)}
        <circle class="guess" cx={X(last.p)} cy={Y(g)} r="9" />
        {pts.map((q) => <text key={q.name} x={X(q.p)} y="290" text-anchor="middle">{q.name}</text>)}
      </svg>
      {!open && <Slider label="Your guess for 1.6B" min={3.35} max={3.95} step={0.01} value={g} onInput={setG} format={(v) => v.toFixed(2)} />}
      <div class="lab-foot">
        {open ? <button type="button" class="go" onClick={() => setOpen(false)}>Guess again</button> : <button type="button" class="go" onClick={() => setOpen(true)}>Show the result</button>}
        <p aria-live="polite">{open ? <>It got <strong>{last.y.toFixed(2)}</strong>{off < 0.04 ? ', and you were close' : `, and you said ${g.toFixed(2)}`}. Each doubling of the size takes off about 0.1.</> : 'Lower is better. Each label on the bottom is roughly two to three times the one before.'}</p>
      </div>
    </figure>
  );
}
