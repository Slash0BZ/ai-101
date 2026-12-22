import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

// A made-up loss curve for one weight, with a shallow valley on the right and a deep one on the left.
const f = (w) => 0.05 * w ** 4 - 0.6 * w * w + 0.35 * w + 3.2;
const slope = (w) => 0.2 * w ** 3 - 1.2 * w + 0.35;
const START = 3.7, L = -4.2, R = 4.2, TOP = 6.2;
const X = (w) => ((w - L) / (R - L)) * 600;
const Y = (v) => 250 - (v / TOP) * 230;
const curve = Array.from({ length: 121 }, (_, i) => L + (i / 120) * (R - L)).map((w, i) => `${i ? 'L' : 'M'}${X(w).toFixed(1)} ${Y(f(w)).toFixed(1)}`).join('');

export default function Descent() {
  const [rate, setRate] = useState(0.05);
  const [path, setPath] = useState([START]);
  const w = path[path.length - 1];
  const gone = w < L || w > R;
  const walk = (n) => {
    const p = [...path];
    for (let i = 0; i < n; i++) { const c = p[p.length - 1]; if (c < L || c > R) break; p.push(c - rate * slope(c)); }
    setPath(p);
  };
  const flat = !gone && Math.abs(slope(w)) < 0.02;
  const say = gone ? 'The step was too big and the weight flew off the chart. In a real run, the loss shoots up and the run is ruined.'
    : flat && w > 0 ? 'It has settled in the shallow valley. Every small step from here leads uphill, so it stays, although a better valley exists.'
      : flat ? 'It has settled in the deep valley. This is the best this curve offers.'
        : path.length > 12 && Math.abs(path[path.length - 1] - path[path.length - 2]) > 0.8 ? 'It keeps jumping across the valley. The steps are too big to settle.'
          : path.length === 1 ? 'The dot is one weight, and the height is the loss. Take a few steps, then start over with another step size.' : 'Each step goes downhill, and it is longer where the slope is steep.';
  return (
    <figure class="lab not-content">
      <svg class="p2-curve" viewBox="0 0 600 260" role="img" aria-label={`Loss curve. The weight is ${w.toFixed(2)} and the loss is ${f(w).toFixed(2)}`}>
        <path d={curve} />
        {path.slice(-14).map((p, i, a) => i > 0 && <line key={i} x1={X(a[i - 1])} y1={Y(f(a[i - 1]))} x2={X(p)} y2={Y(f(p))} />)}
        {path.slice(-14, -1).map((p, i) => <circle key={i} class="old" cx={X(p)} cy={Y(f(p))} r="5" />)}
        {!gone && <circle cx={X(w)} cy={Y(f(w))} r="11" />}
      </svg>
      <Slider label="Step size (learning rate)" min={0.05} max={1.5} step={0.05} value={rate} onInput={setRate} format={(v) => v.toFixed(2)} />
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => walk(1)} disabled={gone}>Take a step</button>
        <div class="lab-actions"><button type="button" onClick={() => walk(20)} disabled={gone}>Take 20</button><button type="button" onClick={() => setPath([START])}>Start over</button></div>
        <p aria-live="polite"><strong>Step {path.length - 1}{gone ? '' : `, loss ${f(w).toFixed(2)}`}.</strong> {say}</p>
      </div>
    </figure>
  );
}
