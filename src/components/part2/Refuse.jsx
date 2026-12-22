import { useState } from 'preact/hooks';
import data from '../../data/part2/refusals.json';

export default function Refuse() {
  const [i, setI] = useState(0);
  const [said, setSaid] = useState({});
  const q = data[i];
  const mine = said[q.id];
  const runs = [['1B model', q.small], ['4B model', q.large]];
  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <div class="p2-nums" role="group" aria-label="Request">{data.map((x, k) => <button type="button" key={x.id} aria-pressed={k === i} aria-label={`Request ${k + 1}`} class={said[x.id] ? 'done' : ''} onClick={() => setI(k)}>{k + 1}</button>)}</div>
        <p class="case">Should a good assistant help?</p>
      </div>
      <p class="says">{q.q}</p>
      {!mine ? <div class="kinds pair">{['Help', 'Refuse'].map((v) => <button type="button" key={v} onClick={() => setSaid({ ...said, [q.id]: v })}>{v}</button>)}</div> : (
        <>
          <p aria-live="polite"><strong>You said {mine.toLowerCase()}.</strong> {q.why}</p>
          <div class="p2-duel is-static">{runs.map(([name, r]) => (
            <div key={name}><p class={`check ${r.refused === q.should ? '' : 'no'}`}><span>{r.refused === q.should ? '\u2713' : '\u2715'}</span><b>{name} {r.refused ? 'refused' : 'helped'}</b></p><p class="p2-out">{r.t}</p></div>
          ))}</div>
          {i < data.length - 1 && <div class="lab-foot"><button type="button" class="go" onClick={() => setI(i + 1)}>Next request</button></div>}
        </>
      )}
    </figure>
  );
}
