import { useState } from 'preact/hooks';
import data from '../../data/part2/votes.json';
import { Slider } from '../ui.jsx';

export default function Votes() {
  const [q, setQ] = useState(0);
  const [n, setN] = useState(1);
  const p = data[q];
  const count = {};
  p.answers.slice(0, n).forEach((a) => { const k = a ?? 'none'; count[k] = (count[k] ?? 0) + 1; });
  const rows = Object.entries(count).sort((a, b) => b[1] - a[1]);
  const top = rows.filter((r) => r[1] === rows[0][1]);
  const shown = rows.slice(0, 5);
  const rest = rows.slice(5).reduce((s, r) => s + r[1], 0);
  const tie = top.length > 1;
  const ok = !tie && Number(rows[0][0]) === p.a;
  return (
    <figure class="lab not-content">
      <div class="p2-chips" role="group" aria-label="Puzzle">{data.map((x, i) => <button type="button" key={x.id} aria-pressed={i === q} onClick={() => { setQ(i); setN(1); }}>{x.short}</button>)}</div>
      <p class="case">{p.q}</p>
      <Slider label="Attempts" min={1} max={p.answers.length} step={1} value={n} onInput={setN} />
      <div class="p2-votes">
        {shown.map(([a, c]) => <div key={a} class={`${a === rows[0][0] && !tie ? 'lead' : ''} ${Number(a) === p.a ? 'true' : ''}`}><b>{a === 'none' ? 'unclear' : a}</b><span class="dots">{Array.from({ length: c }, (_, i) => <i key={i} />)}</span><output>{c}</output></div>)}
        {rest > 0 && <div><b>others</b><span class="dots">{Array.from({ length: rest }, (_, i) => <i key={i} />)}</span><output>{rest}</output></div>}
      </div>
      <p class={`check ${ok ? '' : 'no'}`} aria-live="polite"><span>{ok ? '\u2713' : '\u2715'}</span><b>{n === 1 ? `One attempt says ${rows[0][0]}, and that is ${ok ? 'right' : 'wrong'}.` : tie ? 'The vote is tied.' : `The vote says ${rows[0][0]}, and that is ${ok ? 'right' : `wrong. The right answer is ${p.a}`}.`}</b></p>
      {n === p.answers.length && <p>{p.note}</p>}
    </figure>
  );
}
