import { useState } from 'preact/hooks';
import data from '../../data/part10/horizons.json';
import { Seg } from '../ui.jsx';

const M = data.models.map(([name, date, p50, lo, hi, p80]) => ({ name, date, p50, lo, hi, p80, t: new Date(date).getTime() }));
const W = 620, H = 330, t0 = Date.UTC(2023, 0, 1), t1 = Date.UTC(2026, 6, 1);
const X = (t) => 62 + ((t - t0) / (t1 - t0)) * (W - 80);
const say = (m) => (m < 60 ? `${m < 10 ? m.toFixed(1) : Math.round(m)} minutes` : `${(m / 60).toFixed(m < 600 ? 1 : 0)} hours`);
const LOG = [[1, '1 min'], [10, '10 min'], [60, '1 hour'], [480, '8 hours'], [2400, '40 hours']];
const LIN = [[0, '0'], [300, '5 h'], [600, '10 h'], [900, '15 h'], [1200, '20 h']];

export default function Horizon() {
  const [p, setP] = useState('p50');
  const [log, setLog] = useState(false);
  const [i, setI] = useState(6);
  const top = 1200;
  const Y = (v) => (log ? H - 34 - ((Math.log10(Math.max(0.5, v)) - Math.log10(0.5)) / (Math.log10(4000) - Math.log10(0.5))) * (H - 50) : H - 34 - (Math.min(v, top) / top) * (H - 50));
  const m = M[i];
  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <Seg label="Success rate" value={p} onChange={setP} options={[{ value: 'p50', label: 'Succeeds half the time' }, { value: 'p80', label: 'Succeeds 80%' }]} />
        <Seg label="Scale" value={log} onChange={setLog} options={[{ value: false, label: 'Plain scale' }, { value: true, label: 'Log scale' }]} />
      </div>
      <svg class="p10-chart dots-chart" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Time horizon of 16 models by release date">
        {(log ? LOG : LIN).map(([v, l]) => <g key={l}><line class="grid" x1="62" x2={W - 8} y1={Y(v)} y2={Y(v)} /><text x="56" y={Y(v) + 5} text-anchor="end">{l}</text></g>)}
        {[2023, 2024, 2025, 2026].map((y) => <text key={y} x={X(Date.UTC(y, 0, 1))} y={H - 10} text-anchor="middle">{y}</text>)}
        {p === 'p50' && <g class="range-bar"><line x1={X(m.t)} x2={X(m.t)} y1={Y(m.lo)} y2={Y(m.hi)} /></g>}
        {M.map((x, k) => (
          <g key={x.name} class={`dot ${k === i ? 'on' : ''}`} role="button" tabIndex={0} aria-label={`${x.name}, ${say(x[p])}`} aria-pressed={k === i} onClick={() => setI(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k); } }}>
            <circle class="hit" cx={X(x.t)} cy={Y(x[p])} r="15" /><circle cx={X(x.t)} cy={Y(x[p])} r={k === i ? 8 : 6} />
          </g>
        ))}
      </svg>
      <div class="lab-foot"><p aria-live="polite"><strong>{m.name}, {new Date(m.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}.</strong> It {p === 'p50' ? 'succeeds half the time' : 'succeeds 80% of the time'} on tasks that take a human expert about <strong>{say(m[p])}</strong>.{p === 'p50' && ` METR puts the true value between ${say(m.lo)} and ${say(m.hi)}.`}</p>
        <div class="lab-actions"><button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>Previous</button><button type="button" onClick={() => setI(Math.min(M.length - 1, i + 1))} disabled={i === M.length - 1}>Next</button></div></div>
    </figure>
  );
}
