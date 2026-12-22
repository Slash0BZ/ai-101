import { useState } from 'preact/hooks';
import data from '../../data/part2/embeddings.json';
import { Seg } from '../ui.jsx';

const { animals, axes, near } = data;
const AXES = { sea: ['Land', 'Sea'], danger: ['Harmless', 'Dangerous'], farm: ['Wild', 'Farm'], size: ['Tiny', 'Huge'] };
const options = Object.entries(AXES).map(([value, [a, b]]) => ({ value, label: `${a} to ${b.toLowerCase()}` }));
const NOTE = {
  sea: 'This direction works well. All four sea animals sit at one end.',
  danger: 'The dog is at one end and the shark at the other. The duck is far too dangerous.',
  farm: 'Sheep and horse stand out, as they should.',
  size: 'The elephant is at the right end, but the dog comes out smaller than the mouse. This direction is not reliable.',
};

const SPOTS = [];
for (let dx = -45; dx <= 45; dx += 3) for (let dy = -45; dy <= 45; dy += 1.5) SPOTS.push([dx, dy]);
SPOTS.sort((a, b) => Math.hypot(a[0] * 0.8, a[1]) - Math.hypot(b[0] * 0.8, b[1]));

export default function Animals() {
  const [x, setX] = useState('sea');
  const [y, setY] = useState('danger');
  const [at, setAt] = useState(animals.indexOf('dog'));
  const [last, setLast] = useState('sea');
  // A name that would cover another one moves to the nearest free spot.
  const placed = [];
  animals.map((_, i) => i).sort((a, b) => axes[y][b] - axes[y][a]).forEach((i) => {
    const px = 7 + axes[x][i] * 85, py = 8 + (1 - axes[y][i]) * 80;
    const free = SPOTS.find(([dx, dy]) => { const u = px + dx, v = py + dy; return u > 6 && u < 94 && v > 7 && v < 91 && !placed.some((q) => Math.abs(q.px - u) < 15 && Math.abs(q.py - v) < 7.2); }) ?? [0, 0];
    placed.push({ i, px: px + free[0], py: py + free[1] });
  });
  const pos = Object.fromEntries(placed.map((p) => [p.i, p]));
  const mates = near[at].map((n) => n[0]);
  return (
    <figure class="lab not-content">
      <div class="p2-axes">
        <div><p class="case">Left to right</p><Seg label="Left to right" options={options} value={x} onChange={(v) => { setX(v); setLast(v); }} /></div>
        <div><p class="case">Bottom to top</p><Seg label="Bottom to top" options={options} value={y} onChange={(v) => { setY(v); setLast(v); }} /></div>
      </div>
      <div class="p2-field" role="group" aria-label="Animals placed by the model">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{mates.map((j) => <line key={j} x1={pos[at].px} y1={pos[at].py} x2={pos[j].px} y2={pos[j].py} vector-effect="non-scaling-stroke" />)}</svg>
        {animals.map((a, i) => <button type="button" key={a} aria-pressed={i === at} class={mates.includes(i) ? 'mate' : ''} style={{ left: `${pos[i].px}%`, top: `${pos[i].py}%` }} onClick={() => setAt(i)}>{a}</button>)}
        <span class="l">{AXES[x][0]}</span><span class="r">{AXES[x][1]}</span><span class="t">{AXES[y][1]}</span><span class="b">{AXES[y][0]}</span>
      </div>
      <div class="lab-foot" aria-live="polite">
        <p><strong>Closest to {animals[at]}</strong>, using all 384 numbers: {near[at].map(([j, s]) => `${animals[j]} ${s.toFixed(2)}`).join(', ')}.</p>
        <p>{NOTE[last]}</p>
      </div>
    </figure>
  );
}
