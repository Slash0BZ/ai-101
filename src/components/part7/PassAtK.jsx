import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import { Trace } from './parts.jsx';
import tasks from '../../data/part7/trials.json';

const pct = (v) => `${Math.round(v * 100)}%`;

export default function PassAtK() {
  const [k, setK] = useState(1);
  const [rule, setRule] = useState('any');
  const [at, setAt] = useState([1, 0]);
  const rate = tasks.map((t) => t.runs.filter((r) => r.ok).length / t.runs.length);
  const score = (p) => (rule === 'any' ? 1 - (1 - p) ** k : p ** k);
  const mean = rate.reduce((a, p) => a + score(p), 0) / rate.length;
  const t = tasks[at[0]];
  const r = t.runs[at[1]];
  return (
    <figure class="lab p7-fig not-content">
      <div class="p7-grid" role="group" aria-label="Seven tasks, ten runs each">
        {tasks.map((x, i) => (
          <div key={x.id}><span class="name">{x.tag}</span>
            <div>{x.runs.map((y, j) => <button type="button" key={j} aria-label={`${x.tag}, run ${j + 1}, ${y.ok ? 'passed' : 'failed'}`} aria-pressed={at[0] === i && at[1] === j} class={y.ok ? 'ok' : ''} onClick={() => setAt([i, j])}>{y.ok ? '\u2713' : '\u2715'}</button>)}</div>
            <output>{pct(score(rate[i]))}</output></div>
        ))}
      </div>
      <Seg label="Score" value={rule} onChange={setRule} options={[{ value: 'any', label: 'pass@k: at least one of k works' }, { value: 'all', label: 'pass^k: all k work' }]} />
      <Slider label="k, the number of tries" value={k} min={1} max={10} step={1} onInput={setK} />
      <div class="p7-big" aria-live="polite"><strong>{pct(mean)}</strong><p>is the average {rule === 'any' ? `pass@${k}` : `pass^${k}`} over the seven tasks. {k === 1 ? 'With one try the two scores are the same.' : rule === 'any' ? 'This is the right score when someone picks the best of several tries.' : 'This is the right score when every customer gets one try and each must work.'}</p></div>
      <details class="p7-more"><summary>{t.tag}, run {at[1] + 1}: {r.ok ? 'passed' : 'failed'}. Read it.</summary>
        <p class="sub"><strong>Task:</strong> {t.ask}</p><p class="sub"><strong>Passes if:</strong> {t.need}</p><Trace steps={r.steps} answer={r.answer || 'No answer. The run reached the limit of 12 calls.'} /></details>
    </figure>
  );
}
