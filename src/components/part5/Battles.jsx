import { useState } from 'preact/hooks';
import data from '../../data/part5/battles.json';

/** An answer. Long ones start folded, with a button to read the rest. */
function Reply({ text }) {
  const [open, setOpen] = useState(false);
  if (text.length < 600) return <div class="p5-reply">{text}</div>;
  return (
    <>
      <div class={`p5-reply ${open ? '' : 'fold'}`}>{text}</div>
      <button type="button" class="p5-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Read the rest'}</button>
    </>
  );
}

/** Blind votes between two models, as on an arena, followed by the facts. */
export default function Battles() {
  const [n, setN] = useState(0);
  const [votes, setVotes] = useState([]);
  const b = data[n];
  const vote = votes[n];
  const done = votes.length === data.length;
  const wins = (m) => votes.reduce((s, v, i) => s + (data[i].sides[v].model === m), 0);
  const models = [...new Set(data.flatMap((x) => x.sides.map((s) => s.model)))];
  return (
    <figure class="lab not-content">
      <p class="case">Battle {n + 1} of {data.length}</p>
      <p class="p5-ask">{b.q}</p>
      <div class="p5-pair">{b.sides.map((s, i) => (
        <div key={`${n}${i}`} class={vote === i ? 'won' : ''}><p class="case">{vote === undefined ? `Model ${i + 1}` : s.model}</p><Reply text={s.text} />
          {vote === undefined ? <button type="button" class="go" onClick={() => setVotes([...votes, i])}>This one is better</button> : <p class="p5-pick">{s.verdict}</p>}</div>))}</div>
      {vote !== undefined && <div class="lab-foot"><p aria-live="polite">{b.why}</p>{!done && <button type="button" class="go" onClick={() => setN(n + 1)}>Next battle</button>}</div>}
      {done && <p class="p5-score"><strong>Your votes:</strong> {models.map((m) => `${m} ${wins(m)}`).join(', ')}. <strong>Better answers by the facts:</strong> {models.map((m) => `${m} ${data.filter((x) => x.best !== null && x.sides[x.best].model === m).length}`).join(', ')}.</p>}
    </figure>
  );
}
