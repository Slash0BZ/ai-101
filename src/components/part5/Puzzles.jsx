import { useState } from 'preact/hooks';
import data from '../../data/part5/puzzles.json';
import { Seg } from '../ui.jsx';

/** A famous puzzle and the same puzzle with one thing changed. */
export default function Puzzles() {
  const [k, setK] = useState(0);
  const [v, setV] = useState('old');
  const [i, setI] = useState(0);
  const p = data[k];
  const side = p[v];
  const other = p[v === 'old' ? 'new' : 'old'];
  const a = side.answers[i];
  const right = (s) => s.answers.filter((x) => x.ok).length;
  return (
    <figure class="lab not-content">
      <Seg label="Puzzle" value={k} onChange={(x) => { setK(x); setV('old'); setI(0); }} options={data.map((x, j) => ({ value: j, label: x.name }))} />
      <div class="p5-ask p5-puzzle">{side.parts.map((s, j) => (j % 2 ? <mark key={j}>{s}</mark> : s))}</div>
      <Seg label="Version" value={v} onChange={(x) => { setV(x); setI(Math.max(0, p[x].answers.findIndex((y) => !y.ok))); }} options={[{ value: 'old', label: 'The famous version' }, { value: 'new', label: 'One thing changed' }]} />
      <div class="dots" role="group" aria-label="Ten answers">{side.answers.map((x, j) => <button type="button" key={j} class={`p5-dot ${x.ok ? 'ok' : ''}`} aria-pressed={j === i} aria-label={`Answer ${j + 1}, ${x.ok ? 'right' : 'wrong'}`} onClick={() => setI(j)}>{x.ok ? '\u2713' : '\u2715'}</button>)}</div>
      <p class="p5-score" aria-live="polite"><strong>{right(side)} of 10 right.</strong>{v === 'new' && ` The famous version got ${right(other)}.`}</p>
      <p class={`check ${a.ok ? '' : 'no'}`}><span>{a.ok ? '\u2713' : '\u2715'}</span><span class="grow">{a.text}</span></p>
      <p class="sub"><strong>Right answer:</strong> {side.truth}</p>
    </figure>
  );
}
