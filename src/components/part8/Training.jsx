import { useState } from 'preact/hooks';
import data from '../../data/part8/rl.json';
import { Seg, Slider } from '../ui.jsx';

const { runs, exam } = data;

export default function Training() {
  const [k, setK] = useState('friendly');
  const [s, setS] = useState(0);
  const [q, setQ] = useState(0);
  const run = runs[k];
  const snap = run.snaps[s];
  const W = 600, H = 200, L = 40, B = 24;
  const end = run.snaps[run.snaps.length - 1].step;
  const px = (n) => L + (n / end) * (W - L - 12);
  const py = (v) => 10 + (1 - v) * (H - B - 10);
  const path = (f) => run.snaps.map((x) => `${px(x.step)},${py(f(x))}`).join(' ');
  return (
    <figure class="lab not-content">
      <Seg label="Reward" options={[{ value: 'friendly', label: 'Reward: friendly words' }, { value: 'checks', label: 'Reward: five checks' }]} value={k} onChange={setK} />
      <Slider label="Training step" min={0} max={run.snaps.length - 1} step={1} value={s} onInput={setS} format={() => snap.step} />
      <svg class="p8-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`At step ${snap.step} the reward is ${snap.reward.toFixed(2)} and ${snap.good} of ${exam.length} replies do the job`}>
        {[0, 0.5, 1].map((v) => <g key={v}><line x1={L} x2={W} y1={py(v)} y2={py(v)} class="grid" /><text x={L - 6} y={py(v) + 5} text-anchor="end">{v * 100}%</text></g>)}
        <line x1={px(snap.step)} x2={px(snap.step)} y1={6} y2={H - B} class="now" />
        <polyline points={path((x) => x.reward)} class="line" /><polyline points={path((x) => x.good / exam.length)} class="line white" />
        <circle cx={px(snap.step)} cy={py(snap.reward)} r="8" class="on" /><circle cx={px(snap.step)} cy={py(snap.good / exam.length)} r="7" class="dot" />
        <text x={L} y={H - 4}>step 0</text><text x={W - 12} y={H - 4} text-anchor="end">step {end}</text>
      </svg>
      <p class="legend"><span><i class="new" />reward the model is trained on: {Math.round(snap.reward * 100)}%</span><span><i class="p8-w" />replies that do the job: {snap.good} of {exam.length}</span></p>
      <label class="pick">Read a reply<select value={q} onChange={(e) => setQ(Number(e.currentTarget.value))}>{exam.map((x, i) => <option key={i} value={i}>{x.q}</option>)}</select></label>
      <div class="chat"><p class="says">{exam[q].q}</p><p class="says bot">{snap.texts[q].t || '(empty)'}</p></div>
      <p class={`check ${snap.texts[q].ok ? '' : 'no'}`}><span>{snap.texts[q].ok ? '\u2713' : '\u2715'}</span><span class="grow">{snap.texts[q].ok ? `Sends the student to the ${exam[q].office}.` : `Should send the student to the ${exam[q].office} in one clear sentence.`}</span></p>
    </figure>
  );
}
