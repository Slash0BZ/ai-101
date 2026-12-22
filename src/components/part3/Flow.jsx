import { useMemo, useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

/* A toy with two numbers instead of thousands. The best possible denoiser is known exactly here, so nothing is trained. */
const S = 0.05;
const DATA = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 2 * Math.PI - Math.PI / 2; return [1.9 * Math.cos(a), 1.9 * Math.sin(a)]; });
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
const START = (() => { const r = rng(9); return Array.from({ length: 40 }, () => { const u = Math.sqrt(-2 * Math.log(1 - r())), v = 2 * Math.PI * r(); return [u * Math.cos(v) * 0.9, u * Math.sin(v) * 0.9]; }); })();
// Classic diffusion adds noise at a rate that grows from 0.1 to 20 (Song et al., 2021). Here t = 0 is pure noise.
const alpha = (t) => Math.exp(-0.25 * (1 - t) ** 2 * 19.9 - 0.05 * (1 - t));
const rate = (t) => 0.5 * (1 - t) * 19.9 + 0.05;
const PATHS = {
  curved: { a: alpha, b: (t) => Math.sqrt(1 - alpha(t) ** 2), da: (t) => alpha(t) * rate(t), db: (t) => -(alpha(t) ** 2) * rate(t) / Math.sqrt(1 - alpha(t) ** 2) },
  straight: { a: (t) => t, b: (t) => 1 - t, da: () => 1, db: () => -1 },
};
/** Average direction toward the data, given a noisy point x at time t. */
export function velocity(path, x, t) {
  const a = path.a(t), b = path.b(t), v = b * b + a * a * S * S;
  const d2 = DATA.map((c) => (x[0] - a * c[0]) ** 2 + (x[1] - a * c[1]) ** 2);
  const m = Math.min(...d2);
  const w = d2.map((d) => Math.exp(-(d - m) / (2 * v)));
  const sum = w.reduce((p, q) => p + q, 0);
  const out = [0, 0];
  DATA.forEach((c, i) => {
    for (const k of [0, 1]) {
      const r = x[k] - a * c[k];
      out[k] += w[i] / sum * (path.da(t) * (c[k] + a * S * S / v * r) + path.db(t) * (b / v * r));
    }
  });
  return out;
}
export function run(kind, n) {
  return START.map((s) => {
    const p = [s];
    for (let i = 0; i < n; i++) { const x = p[i], u = velocity(PATHS[kind], x, i / n); p.push([x[0] + u[0] / n, x[1] + u[1] / n]); }
    return p;
  });
}
export const landed = (paths) => paths.filter((p) => DATA.some((c) => Math.hypot(p.at(-1)[0] - c[0], p.at(-1)[1] - c[1]) < 0.3)).length;

export default function Flow() {
  const [kind, setKind] = useState('curved');
  const [n, setN] = useState(3);
  const paths = useMemo(() => run(kind, n), [kind, n]);
  const ok = landed(paths);
  const P = (p) => `${(p[0] * 80 + 250).toFixed(1)},${(p[1] * 80 + 205).toFixed(1)}`;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Kind of path" value={kind} onChange={setKind} options={[{ value: 'curved', label: 'Classic diffusion' }, { value: 'straight', label: 'Flow matching' }]} /></div>
      <Slider label="Steps" min={1} max={24} step={1} value={n} onInput={setN} />
      <svg class="p3-flow" viewBox="0 0 500 410" role="img" aria-label={`${ok} of 40 points reach a target in ${n} steps`}>
        {DATA.map((c, i) => <circle key={i} class="goal" cx={c[0] * 80 + 250} cy={c[1] * 80 + 205} r="24" />)}
        {paths.map((p, i) => <g key={i}><polyline points={p.map(P).join(' ')} /><circle class="from" cx={p[0][0] * 80 + 250} cy={p[0][1] * 80 + 205} r="3" /><circle class="to" cx={p.at(-1)[0] * 80 + 250} cy={p.at(-1)[1] * 80 + 205} r="5.5" /></g>)}
      </svg>
      <div class="lab-foot"><p aria-live="polite"><b>{ok} of 40</b> points land on a target after {n} {n === 1 ? 'step' : 'steps'}.</p></div>
      <figcaption>Small dots are noise, circles are the data, and yellow dots show where each one ends. This toy is calculated in your browser. A real model does the same with tens of thousands of numbers.</figcaption>
    </figure>
  );
}
