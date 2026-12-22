import { useState } from 'preact/hooks';
import rag from '../data/rag.json';
import answers from '../data/rag-answers.json';

const SIZES = [['small', '25 words'], ['medium', '60 words'], ['large', 'Whole page']];
const KS = [1, 2, 3, 4, 5];
const get = (q, s, k) => answers.runs[`${q}|${s}|${k}`];
const score = (s, k) => rag.questions.filter((q) => get(q.id, s, k)?.ok).length;

/** Average number of words handed to the model per question. */
const words = (s, k) => {
  const { chunks, scores } = rag.sizes[s];
  const len = chunks.map((c) => c.t.split(' ').length);
  const total = rag.questions.reduce((sum, q) => sum + len.map((n, i) => [scores[q.id][i], n]).sort((a, b) => b[0] - a[0]).slice(0, k).reduce((a, x) => a + x[1], 0), 0);
  return Math.round(total / rag.questions.length);
};

export default function Scoreboard() {
  const [[s, k], setCell] = useState(['small', 5]);
  return (
    <figure class="lab not-content">
      <table class="board">
        <caption>Right answers out of five, for every setting</caption>
        <thead><tr><td /><th colspan="5" scope="colgroup">Passages sent to the model</th></tr><tr><th scope="col">Length</th>{KS.map((x) => <th scope="col" key={x}>{x}</th>)}</tr></thead>
        <tbody>{SIZES.map(([id, label]) => (
          <tr key={id}><th scope="row">{label}</th>{KS.map((x) => { const v = score(id, x); return (
            <td key={x}><button type="button" aria-pressed={s === id && k === x} aria-label={`${label}, ${x} passages: ${v} of 5 right`} style={{ '--v': v / 5 }} class={v >= 3 ? 'hi' : ''} onClick={() => setCell([id, x])}>{v}</button></td>); })}</tr>
        ))}</tbody>
      </table>
      <p><strong>{SIZES.find((x) => x[0] === s)[1]}, {k} {k === 1 ? 'passage' : 'passages'}:</strong> {score(s, k)} of 5 right, sending about {words(s, k)} words per question.</p>
      <div class="five" aria-live="polite">{rag.questions.map((q) => { const a = get(q.id, s, k); return (
        <div key={q.id}><span class={a?.ok ? 'ok' : ''} role="img" aria-label={a?.ok ? 'Right' : 'Not right'}>{a?.ok ? '\u2713' : '\u2715'}</span><p>{q.q}<br /><strong>{a?.text}</strong></p></div>); })}</div>
    </figure>
  );
}
