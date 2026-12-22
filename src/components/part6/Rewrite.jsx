import { useState } from 'preact/hooks';
import rows from '../../data/part6/rewrite.json';
import search from '../../data/part6/search.json';

export default function Rewrite() {
  const [id, setId] = useState('where');
  const r = rows.find((x) => x.id === id);
  const side = (name, text, res) => (
    <div class={res.rank === 1 ? 'first' : ''}>
      <p class="sub">{name}</p>
      <p class="p6-said">{text}</p>
      <ol>{res.top.map((i) => <li key={i} class={i === r.gold ? 'gold' : ''}>{search.passages[i].title}</li>)}</ol>
      <p>Right passage: <strong>number {res.rank}</strong></p>
    </div>
  );
  return (
    <figure class="lab not-content">
      <div class="p6-try" role="group" aria-label="Follow-up questions">{rows.map((x) => <button type="button" key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.u2}</button>)}</div>
      <div class="chat"><p class="says">{r.u1}</p><p class="says bot">{r.m1}</p><p class="says">{r.u2}</p></div>
      <div class="p6-pair" aria-live="polite">{side('Searched as typed', r.u2, r.before)}{side('Rewritten by the model first', r.new, r.after)}</div>
    </figure>
  );
}
