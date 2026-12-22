import { useEffect, useRef, useState } from 'preact/hooks';
import data from '../../data/part2/thinking.json';
import { Slider } from '../ui.jsx';

const { budgets, puzzles } = data;

export default function Budget() {
  const [b, setB] = useState(0);
  const [i, setI] = useState(data.start);
  const p = puzzles[i];
  const box = useRef();
  // Show the end of the thought, because that is where it was cut off.
  useEffect(() => { box.current.scrollTop = box.current.scrollHeight; }, [b, i]);
  const run = p.runs[b];
  const right = puzzles.filter((x) => x.runs[b].ok).length;
  const tokens = puzzles.reduce((n, x) => n + x.runs[b].used, 0) / puzzles.length;
  return (
    <figure class="lab not-content">
      <Slider label="Thinking budget" min={0} max={budgets.length - 1} step={1} value={b} onInput={setB} format={(v) => (budgets[v] ? `up to ${budgets[v].toLocaleString('en-US')} tokens` : 'no thinking')} />
      <div class="p2-pair">
        <p class="p2-big" aria-live="polite"><small>Right answers</small>{right} of {puzzles.length}</p>
        <p class="p2-big"><small>Thinking per puzzle, on average</small>{Math.round(tokens).toLocaleString('en-US')} <small>tokens, which you pay for</small></p>
      </div>
      <div class="p2-grid16" role="group" aria-label="Puzzle">{puzzles.map((x, k) => <button type="button" key={x.id} class={x.runs[b].ok ? 'ok' : ''} aria-pressed={k === i} aria-label={`Puzzle ${k + 1}, ${x.runs[b].ok ? 'right' : 'wrong'}`} onClick={() => setI(k)}>{x.runs[b].ok ? '\u2713' : '\u2715'}</button>)}</div>
      <p class="case">{p.q}</p>
      <div ref={box} class="p2-thought" tabIndex={0} aria-label="The model's thinking">{run.used === 0 ? <span>No thinking. The model has to answer at once.</span> : <>{p.parts.slice(0, b).join('')}{b < budgets.length - 1 && p.parts.slice(b).join('') && <span> [cut off here]</span>}</>}</div>
      <p class={`check ${run.ok ? '' : 'no'}`} aria-live="polite"><span>{run.ok ? '\u2713' : '\u2715'}</span><b>Answer: {run.said}{!run.ok && `. Right would be ${p.a}`}</b></p>
    </figure>
  );
}
