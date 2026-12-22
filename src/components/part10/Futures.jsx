import { useMemo, useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

// A ball falls through rows of pegs and goes left or right at each one. After k rows, the odds are exact.
const ROWS = 8, W = 200, H = 210;
const X = (k, j) => W / 2 + (j - k / 2) * 21;
const Y = (k) => 24 + k * 21;
const odds = (k) => { let r = [1]; for (let i = 0; i < k; i++) r = [...r, 0].map((v, j) => (v + (r[j - 1] ?? 0)) / 2); return r; };

function Pegs({ children }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {Array.from({ length: ROWS }, (_, k) => Array.from({ length: k + 1 }, (_, j) => <circle key={`${k}-${j}`} class="peg" cx={X(k, j)} cy={Y(k) + 10.5} r="2" />))}
      {children}
    </svg>
  );
}

export default function Futures() {
  const [k, setK] = useState(1);
  const [seed, setSeed] = useState([1, 0, 1, 1, 0, 0, 1, 0]);
  const p = useMemo(() => odds(k), [k]);
  const path = seed.slice(0, k).reduce((a, b) => a + b, 0);
  const wide = p.length - 1;
  return (
    <figure class="lab not-content">
      <p class="case">A ball drops through pegs. Where will it be after {k} {k === 1 ? 'row' : 'rows'}?</p>
      <div class="p10-three">
        <div><Pegs>{p.map((v, j) => <circle key={j} class="ball" cx={X(k, j)} cy={Y(k)} r="9" style={{ opacity: v }} />)}</Pegs><b>Predict every pixel</b><p>Learns the average of all futures. {k === 0 ? 'Now is certain, so it is sharp.' : k < 3 ? 'Several faint balls, though only one exists.' : 'The ball has turned into fog.'}</p></div>
        <div><Pegs><circle class="ball" cx={X(k, path)} cy={Y(k)} r="9" /></Pegs><b>Imagine one future</b><p>Always sharp, and right {p[path] === 1 ? 'every time' : `${Math.round(p[path] * 100)}% of the time`}. <button type="button" class="p10-link" onClick={() => setSeed(seed.map(() => (Math.random() < 0.5 ? 0 : 1)))}>Imagine another</button></p></div>
        <div><Pegs><rect class="zone" x={X(k, 0) - 12} y={Y(k) - 12} width={X(k, wide) - X(k, 0) + 24} height="24" rx="12" /></Pegs><b>Predict a summary</b><p>“Row {k}, for certain. {k === 0 ? 'In the middle.' : `Somewhere in ${wide + 1} places, most likely near the middle.`}”</p></div>
      </div>
      <Slider label="How far ahead" min={0} max={ROWS} step={1} value={k} onInput={setK} format={(v) => (v === 0 ? 'now' : `${v} ${v === 1 ? 'row' : 'rows'}`)} />
    </figure>
  );
}
