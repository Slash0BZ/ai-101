import { useState } from 'preact/hooks';
import data from '../../data/part5/sets.json';
import { Seg } from '../ui.jsx';

const { topics, kinds, sets } = data;

/** Where each set of test questions lands: topic by kind of question. */
export default function Coverage() {
  const [s, setS] = useState('asked');
  const [cell, setCell] = useState(null);
  const set = sets.find((x) => x.id === s);
  const at = (t, k) => set.questions.filter((q) => q.topic === t && q.kind === k);
  const filled = topics.reduce((n, t) => n + kinds.filter((k) => at(t, k.id).length).length, 0);
  const good = set.questions.filter((q) => !q.why).length;
  const list = cell ? at(cell[0], cell[1]) : [];
  return (
    <figure class="lab not-content">
      <Seg label="Set of questions" value={s} onChange={(v) => { setS(v); setCell(null); }} options={sets.map((x) => ({ value: x.id, label: x.name }))} />
      <p class="sub">{set.about}</p>
      <div class="p5-two">
        <p><strong>{good} of {set.questions.length}</strong> answers were good</p>
        <p><strong>{filled} of {topics.length * kinds.length}</strong> boxes have a question</p>
      </div>
      <table class="board p5-cover">
        <caption class="sr-only">Number of questions for each topic and kind</caption>
        <thead><tr><td />{kinds.map((k) => <th scope="col" key={k.id}>{k.name}</th>)}</tr></thead>
        <tbody>{topics.map((t) => <tr key={t}><th scope="row">{t}</th>{kinds.map((k) => { const c = at(t, k.id).length; return (
          <td key={k.id}><button type="button" disabled={!c} class={c >= 2 ? 'hi' : ''} style={{ '--v': c ? Math.min(1, 0.3 + c * 0.25) : 0 }} aria-pressed={!!cell && cell[0] === t && cell[1] === k.id} aria-label={`${t}, ${k.name}: ${c}`} onClick={() => setCell([t, k.id])}>{c || ''}</button></td>); })}</tr>)}</tbody>
      </table>
      <div class="five p5-list" aria-live="polite">
        {!cell && <p>Tap a number to read the questions and the answers they got.</p>}
        {list.map((q) => <div key={q.q}><span class={!q.why ? 'ok' : ''} role="img" aria-label={!q.why ? 'Good answer' : 'Bad answer'}>{!q.why ? '\u2713' : '\u2715'}</span><p>{q.q}<br /><strong>{q.a}</strong>{q.why && <small class="p5-why">{q.why}</small>}</p></div>)}
      </div>
    </figure>
  );
}
