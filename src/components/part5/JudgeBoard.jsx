import { useState } from 'preact/hooks';
import data from '../../data/part5/judges.json';

const { answers, judges } = data;
const CELLS = [
  ['caught', 'Bad answers it failed', (a, v) => !a.ok && !v],
  ['missed', 'Bad answers it passed', (a, v) => !a.ok && v],
  ['alarm', 'Good answers it failed', (a, v) => a.ok && !v],
  ['right', 'Good answers it passed', (a, v) => a.ok && v],
];

/** Compare a judge with human labels on the same 40 answers. */
export default function JudgeBoard() {
  const [j, setJ] = useState(judges[0].id);
  const [cell, setCell] = useState('missed');
  const judge = judges.find((x) => x.id === j);
  const verdict = (a) => (j === 'always' ? true : a.judges[j]);
  const inCell = (id) => answers.filter((a) => CELLS.find((c) => c[0] === id)[2](a, verdict(a)));
  const agree = answers.filter((a) => a.ok === verdict(a)).length;
  const bad = answers.filter((a) => !a.ok).length;
  return (
    <figure class="lab not-content">
      <div class="kinds stages" role="group" aria-label="Judge">{judges.map((x) => <button type="button" key={x.id} class={x.id === j ? 'is-right' : ''} aria-pressed={x.id === j} onClick={() => setJ(x.id)}>{x.name}<small>{x.about}</small></button>)}</div>
      {judge.prompt && <details class="p5-prompt"><summary>Read what this judge is told</summary><p>{judge.prompt}</p></details>}
      <div class="p5-two" aria-live="polite">
        <p><strong>{Math.round((agree / answers.length) * 100)}%</strong> agreement with us</p>
        <p><strong>{inCell('caught').length} of {bad}</strong> bad answers caught</p>
      </div>
      <div class="p5-cells" role="group" aria-label="Verdicts">{CELLS.map(([id, label]) => <button type="button" key={id} class={id === 'caught' || id === 'right' ? 'ok' : ''} aria-pressed={id === cell} onClick={() => setCell(id)}><strong>{inCell(id).length}</strong>{label}</button>)}</div>
      <div class="five p5-list">
        {!inCell(cell).length && <p>None.</p>}
        {inCell(cell).map((a) => <div key={a.id}><span class={a.ok ? 'ok' : ''} role="img" aria-label={a.ok ? 'We passed it' : 'We failed it'}>{a.ok ? '\u2713' : '\u2715'}</span><p>{a.q}<br /><strong>{a.text}</strong>{a.why && <small class="p5-why">{a.why}</small>}</p></div>)}
      </div>
    </figure>
  );
}
