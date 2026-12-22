import { useState } from 'preact/hooks';
import data from '../../data/part10/sim.json';
import { Seg, Slider } from '../ui.jsx';

const NAMES = { exact: 'One motor', narrow: 'A few', wide: 'Many', extreme: 'Anything' };
const W = 600, H = 240, lo = Math.log(0.2), hi = Math.log(5);
const X = (v) => 46 + ((Math.log(v) - lo) / (hi - lo)) * (W - 60);
const Y = (p) => 14 + (1 - p) * (H - 60);

export default function SimToReal() {
  const [id, setId] = useState('exact');
  const [k, setK] = useState(9);
  const run = data.runs.find((r) => r.id === id);
  const real = data.grid[k], ok = run.up[k], inside = real >= run.low - 0.01 && real <= run.high + 0.01;
  const path = run.up.map((p, i) => `${i ? 'L' : 'M'}${X(data.grid[i]).toFixed(1)} ${Y(p).toFixed(1)}`).join('');
  return (
    <figure class="lab not-content">
      <p class="case">Motor strengths seen in simulation</p>
      <Seg label="Training range" value={id} onChange={setId} options={data.runs.map((r) => ({ value: r.id, label: NAMES[r.id] }))} />
      <svg class="p10-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Share of tries in which the pole stayed up. With a real motor of ${real} times normal strength: ${Math.round(ok * 100)}%`}>
        <rect class="range" x={X(run.low) - 3} width={X(run.high) - X(run.low) + 6} y="10" height={H - 52} />
        {[0, 0.5, 1].map((p) => <g key={p}><line class="grid" x1="46" x2={W - 14} y1={Y(p)} y2={Y(p)} /><text x="40" y={Y(p) + 5} text-anchor="end">{p * 100}%</text></g>)}
        {[0.2, 0.5, 1, 2, 5].map((v) => <text key={v} x={X(v)} y={H - 25} text-anchor="middle">{v}×</text>)}
        <text x={(W + 32) / 2} y={H - 4} text-anchor="middle">Strength of the real motor</text>
        <path class="main" d={path} />
        <line class="now" x1={X(real)} x2={X(real)} y1="10" y2={H - 42} />
        <circle class="main-dot" cx={X(real)} cy={Y(ok)} r="7" />
      </svg>
      <p class="legend"><span><i class="p10-k-main" />Pole stayed up for six seconds</span><span><i class="p10-k-range" />Strengths it trained on</span></p>
      <Slider label="The real robot’s motor" min={0} max={data.grid.length - 1} step={1} value={k} onInput={setK} format={(i) => `${data.grid[i].toFixed(2)}× normal`} />
      <p aria-live="polite" class="p10-result"><strong>{Math.round(ok * 100)}% of tries succeed</strong> on this motor. {ok > 0.9 ? 'The skill carries over to it.' : inside ? 'It trained on motors like this one, but on so many others too that one simple controller could not suit them all.' : 'It never met a motor like this in simulation.'}</p>
    </figure>
  );
}
