import { useState } from 'preact/hooks';
import data from '../../data/part8/student.json';
import { Seg } from '../ui.jsx';

const { tests, runs, teacher, practice } = data;
const last = runs.length - 1;

export default function StudentCurve() {
  const [r, setR] = useState(0);
  const [q, setQ] = useState(1);
  const run = runs[r];
  const t = tests[q];
  const ok = run.answers[q] === t.g;
  const W = 600, H = 190, L = 34, B = 26;
  const px = (i) => L + 14 + (i / last) * (W - L - 30);
  const py = (s) => 10 + (1 - s / tests.length) * (H - B - 10);
  return (
    <figure class="lab not-content">
      <Seg label="Practice examples" options={runs.map((x, i) => ({ value: i, label: x.n === 0 ? 'None' : x.n }))} value={r} onChange={setR} />
      <svg class="p8-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Right answers out of ${tests.length}: ${runs.map((x) => `${x.score} after ${x.n} examples`).join(', ')}. The teacher gets ${teacher.score}.`}>
        {[0, 20, 40, 60].map((v) => <g key={v}><line x1={L} x2={W} y1={py(v)} y2={py(v)} class="grid" /><text x={L - 8} y={py(v) + 5} text-anchor="end">{v}</text></g>)}
        <line x1={L} x2={W} y1={py(teacher.score)} y2={py(teacher.score)} class="teach" /><text x={L + 6} y={py(teacher.score) + 18} class="strong">Teacher, 4B: {teacher.score}</text>
        <polyline points={runs.map((x, i) => `${px(i)},${py(x.score)}`).join(' ')} class="line" />
        {runs.map((x, i) => <g key={x.n}><circle cx={px(i)} cy={py(x.score)} r={i === r ? 9 : 5} class={i === r ? 'on' : 'dot'} />{i === r && <text x={px(i)} y={py(x.score) + (x.score > 45 ? 30 : -16)} text-anchor={i === last ? 'end' : 'middle'} class="strong">{x.score}</text>}<text x={px(i)} y={H - 4} text-anchor="middle">{x.n}</text></g>)}
      </svg>
      <figcaption>Right answers on {tests.length} messages the student never saw, by number of practice examples</figcaption>
      <div class="sample">
        <p class="case">Student with {run.n || 'no'} practice examples, message {q + 1}</p>
        <div class="p8-sixty" role="group" aria-label="Message">{tests.map((x, i) => <button type="button" key={i} class={run.answers[i] === x.g ? 'ok' : ''} aria-pressed={i === q} aria-label={`Message ${i + 1}, ${run.answers[i] === x.g ? 'right' : 'wrong'}`} onClick={() => setQ(i)} />)}</div>
        <p class="ask">{t.q}</p>
        <p class={`check ${ok ? '' : 'no'}`}><span>{ok ? '\u2713' : '\u2715'}</span><span class="grow">{run.answers[q] || '(empty)'}{!ok && <><br />Right answer: {t.g}</>}</span></p>
      </div>
      <details class="p8-more"><summary>See 12 of the practice examples the teacher wrote</summary><ul>{practice.map(([m, g]) => <li key={m}>{m} <b>{g}</b></li>)}</ul></details>
    </figure>
  );
}
