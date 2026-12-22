import { useState } from 'preact/hooks';
import rounds from '../../data/part4/optimize.json';

const W = 640, H = 230, L = 34, B = 30, T = 14;
const x = (i) => L + 18 + (i * (W - L - 40)) / (rounds.length - 1);
const y = (v) => T + ((12 - v) * (H - T - B)) / 12;

export default function Optimize() {
  const [at, setAt] = useState(0);
  const r = rounds[at];
  const line = (k) => rounds.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p[k])}`).join('');
  return (
    <figure class="lab not-content">
      <p class="legend"><span><i class="p4-a" />The 12 messages the editor saw</span><span><i class="p4-b" />12 other messages</span></p>
      <svg class="p4-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Right answers of 12 per round. Seen: ${rounds.map((p) => p.seen).join(', ')}. Others: ${rounds.map((p) => p.unseen).join(', ')}.`}>
        {[0, 4, 8, 12].map((v) => <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} /><text x={L - 8} y={y(v) + 5} text-anchor="end">{v}</text></g>)}
        <rect x={x(at) - 17} y={T - 8} width="34" height={H - T - B + 16} rx="6" />
        <path class="a" d={line('seen')} /><path class="b" d={line('unseen')} />
        {rounds.map((p, i) => <g key={i}><circle class="a" cx={x(i)} cy={y(p.seen)} r="6" /><circle class="b" cx={x(i)} cy={y(p.unseen)} r="6" /><text x={x(i)} y={H - 6} text-anchor="middle">{i}</text></g>)}
      </svg>
      <div class="lab-foot"><div class="seg" role="group" aria-label="Round">{rounds.map((_, i) => <button type="button" key={i} aria-pressed={i === at} onClick={() => setAt(i)}>{i}</button>)}</div>
        <p aria-live="polite"><strong>Round {at}: {r.seen} and {r.unseen} of 12.</strong> {at === 0 ? 'The starting prompt has no rules.' : r.kept ? 'Better than before, so this version was kept.' : 'No better on the messages it saw, so this version was thrown away.'}</p></div>
      <pre class="p4-code rules">{r.rules || '(no rules)'}</pre>
    </figure>
  );
}
