import { useState } from 'preact/hooks';
import data from '../../data/part9/drift.json';
import { Slider } from '../ui.jsx';

const { kinds, weeks } = data;
const rate = (w) => kinds.reduce((a, k, i) => a + weeks[w].mix[i] * k.right / k.of, 0);

/** The model, the prompt and the pages stay the same. Only the questions change. */
export default function Drift() {
  const [w, setW] = useState(0);
  const now = weeks[w];
  const W = 640, H = 210, x = (i) => 8 + (i / (weeks.length - 1)) * (W - 16), y = (v) => H - 14 - (v / 100) * (H - 44);
  const line = weeks.map((_, i) => `${x(i)},${y(rate(i))}`).join(' ');
  return (
    <figure class="lab not-content">
      <Slider label="Week of the semester" min={1} max={weeks.length} step={1} value={w + 1} onInput={(v) => setW(v - 1)} />
      <div>
        <p class="case">What students ask, in week {w + 1}</p>
        <div class="p9-mix">{kinds.map((k, i) => <div key={k.id}><span>{k.name}</span><span class="p9-span"><i style={{ left: 0, width: `${now.mix[i]}%` }} /></span><output>{now.mix[i]}%</output><small>{k.right} of {k.of} answered well</small></div>)}</div>
      </div>
      <div>
        <p class="case">Good answers</p>
        <svg class="p9-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Good answers fall from ${Math.round(rate(0))} percent in week 1 to ${Math.round(rate(weeks.length - 1))} percent in week ${weeks.length}, while the test set score stays at ${Math.round(rate(0))} percent`}>
          {[0, 50, 100].map((v) => <g key={v}><line class="grid" x1="8" x2={W - 8} y1={y(v)} y2={y(v)} /><text x={W - 8} y={y(v) + (v === 50 ? 18 : -5)} text-anchor="end">{v}%</text></g>)}
          <line class="test" x1={x(0)} x2={x(weeks.length - 1)} y1={y(rate(0))} y2={y(rate(0))} />
          <polyline points={line} />
          <circle cx={x(w)} cy={y(rate(w))} r="8" />
        </svg>
        <div class="legend p9-legend"><span><i class="dash" />Your test set, written in week 1: {Math.round(rate(0))}%</span><span><i class="now" />Real questions, week {w + 1}: {Math.round(rate(w))}%</span></div>
      </div>
      <p aria-live="polite">{now.note}</p>
    </figure>
  );
}
