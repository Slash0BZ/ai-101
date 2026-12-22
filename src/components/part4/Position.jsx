import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part4/position.json';

export default function Position() {
  const [k, setK] = useState(data.length - 1);
  const [at, setAt] = useState(4);
  const d = data[k];
  const spot = d.spots[at];
  const sum = d.spots.reduce((s, x) => s + x.right, 0);
  const of = d.spots.reduce((s, x) => s + x.of, 0);
  return (
    <figure class="lab not-content">
      <Seg label="Length of the list" options={data.map((x, i) => ({ value: i, label: `${x.n} lines` }))} value={k} onChange={setK} />
      <div class="p4-cols">
        {d.spots.map((s, i) => <button type="button" key={i} aria-pressed={i === at} aria-label={`Part ${i + 1} of 10: ${s.right} of ${s.of} right`} onClick={() => setAt(i)}><span><i style={{ height: `${(s.right / s.of) * 100}%` }} /></span><b>{s.right}</b></button>)}
      </div>
      <div class="p4-ends"><span>Start of the list</span><span>End of the list</span></div>
      <p aria-live="polite"><strong>{sum} of {of} right</strong> in a list of about {d.tokens.toLocaleString('en-US')} tokens.{spot.miss ? <> In the tenth you picked, it was asked about line {spot.miss.i + 1}. It answered “{spot.miss.got}”, and the line says “{spot.miss.want}”.</> : ' It made no mistakes in the tenth you picked.'}</p>
    </figure>
  );
}
