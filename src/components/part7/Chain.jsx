import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import { Switch } from './parts.jsx';

export default function Chain() {
  const [p, setP] = useState(95);
  const [n, setN] = useState(20);
  const [check, setCheck] = useState(false);
  const step = check ? 1 - (1 - p / 100) * 0.2 : p / 100;
  const done = step ** n;
  const jobs = Math.round(done * 100);
  const W = 600;
  const H = 190;
  const line = (q) => Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${((i / 100) * W).toFixed(1)} ${(H - q ** i * H).toFixed(1)}`).join(' ');
  return (
    <figure class="lab p7-fig not-content">
      <div class="sliders">
        <Slider label="Chance one step goes right" value={p} min={80} max={99.5} step={0.5} onInput={setP} format={(v) => `${v}%`} />
        <Slider label="Steps in the job" value={n} min={1} max={100} step={1} onInput={setN} />
      </div>
      <Switch label="Check every step" hint="A test catches four of five mistakes, and the step is redone" on={check} onChange={setCheck} />
      <div class="p7-big" aria-live="polite"><strong>{jobs}<small> of 100</small></strong><p>jobs would finish without a mistake.</p></div>
      <svg class="p7-chart" viewBox="-44 -12 656 236" role="img" aria-label={`Chance of a perfect job falls to ${jobs} percent at ${n} steps`}>
        {[0, 50, 100].map((v) => <g key={v}><line x1="0" x2={W} y1={H - (v / 100) * H} y2={H - (v / 100) * H} /><text x="-8" y={H - (v / 100) * H + 5} text-anchor="end">{v}%</text></g>)}
        {[1, 25, 50, 75, 100].map((v) => <text key={v} x={(v / 100) * W} y={H + 24} text-anchor="middle">{v}</text>)}
        {check && <path class="ghost" d={line(p / 100)} />}
        <path d={line(step)} />
        <circle cx={(n / 100) * W} cy={H - done * H} r="8" />
      </svg>
      <p class="sub">Steps in the job, from left to right. This is plain multiplication: the chance of one step, multiplied by itself once per step. Real mistakes are less evenly spread, but the direction is the same.</p>
    </figure>
  );
}
