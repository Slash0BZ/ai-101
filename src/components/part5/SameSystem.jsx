import { useState } from 'preact/hooks';
import data from '../../data/part5/repeat.json';

const { runs, questions, tests } = data;
const lo = Math.min(...runs.map((r) => r.score)) - 3;
const hi = Math.max(...runs.map((r) => r.score)) + 3;

/** The same model on the same tests, ten times. */
export default function SameSystem() {
  const [n, setN] = useState(1);
  const [pick, setPick] = useState(0);
  const shown = runs.slice(0, n);
  const r = runs[pick];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Right answers out of {tests}</p><button type="button" class="go" disabled={n === runs.length} onClick={() => { setN(n + 1); setPick(n); }}>{n === runs.length ? 'All ten runs shown' : 'Run the same tests again'}</button></div>
      <div class="p5-runs" role="group" aria-label="Runs">{shown.map((x, i) => (
        <button type="button" key={i} aria-pressed={i === pick} aria-label={`Run ${i + 1}: ${x.score} of ${tests}`} onClick={() => setPick(i)}>
          <small>Run {i + 1}</small><span class="track"><span style={{ left: `${((x.score - lo) / (hi - lo)) * 100}%` }}>{x.score}</span></span></button>))}</div>
      <p aria-live="polite">{n === 1 ? 'One score. Run it again without changing anything.' : `Lowest ${Math.min(...shown.map((x) => x.score))}, highest ${Math.max(...shown.map((x) => x.score))}. Nothing was changed between runs.`}</p>
      <div class="p5-tests small" role="img" aria-label={`Run ${pick + 1}: ${r.score} right, ${tests - r.score} wrong`}>{r.ok.map((v, i) => <i key={i} class={v ? 'p5-kept' : 'p5-bad'} title={questions[i]}>{v ? '\u2713' : '\u2715'}</i>)}</div>
      <p class="sub">Run {pick + 1}, question by question. {data.always} questions were right in all ten runs, {data.never} were wrong in all ten, and the other {data.mixed} changed from run to run.</p>
    </figure>
  );
}
