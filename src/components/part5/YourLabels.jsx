import { useState } from 'preact/hooks';
import data from '../../data/part5/judges.json';
import { Rule } from './Rule.jsx';

const cards = data.cards.map((id) => data.answers.find((a) => a.id === id));

/** The reader grades answers first, then compares with our labels and a judge's. */
export default function YourLabels() {
  const [mine, setMine] = useState({});
  const [n, setN] = useState(0);
  const done = Object.keys(mine).length === cards.length;
  const c = cards[n];
  const give = (v) => { setMine({ ...mine, [c.id]: v }); if (n < cards.length - 1) setN(n + 1); };
  const same = (a, b) => cards.filter((x) => a(x) === b(x)).length;
  const me = (x) => mine[x.id] === 'pass';
  const us = (x) => x.ok;
  const it = (x) => x.judges[data.shown];
  const pairs = [['You and we', same(me, us)], ['You and the judge', same(me, it)], ['We and the judge', same(us, it)]];
  return (
    <figure class="lab not-content">
      {!done && <>
        <div class="lab-top"><p class="case">Answer {n + 1} of {cards.length}</p><p class="sub">{Object.keys(mine).length} graded</p></div>
        <p class="p5-ask">{c.q}</p>
        <p class="p5-ask p5-said">{c.text}</p>
        <Rule q={c} />
        <div class="kinds pair"><button type="button" onClick={() => give('pass')}>Pass</button><button type="button" onClick={() => give('fail')}>Fail</button></div>
      </>}
      {done && <>
        <div class="p5-agree" aria-live="polite">{pairs.map(([label, v]) => <div key={label}><strong>{v} of {cards.length}</strong><span>{label} agree</span></div>)}</div>
        <table class="p5-verdicts"><thead><tr><th scope="col">Answer</th><th scope="col">You</th><th scope="col">We</th><th scope="col">Judge</th></tr></thead>
          <tbody>{cards.map((x) => <tr key={x.id} class={me(x) === us(x) && us(x) === it(x) ? '' : 'off'}><td>{x.q}<br /><strong>{x.text}</strong><small>{x.why ?? 'It passes all three checks.'}</small></td>{[me(x), us(x), it(x)].map((v, k) => <td key={k}><i class={v ? 'ok' : ''} role="img" aria-label={v ? 'Pass' : 'Fail'}>{v ? '\u2713' : '\u2715'}</i></td>)}</tr>)}</tbody></table>
        <button type="button" class="go" onClick={() => { setMine({}); setN(0); }}>Grade them again</button>
      </>}
    </figure>
  );
}
