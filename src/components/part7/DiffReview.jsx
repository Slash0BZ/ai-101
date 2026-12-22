import { useState } from 'preact/hooks';
import { Dots } from './parts.jsx';
import diffs from '../../data/part7/reviews.json';

export default function DiffReview() {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState({});
  const d = diffs[i];
  const pick = picks[d.id];
  const open = pick === undefined;
  const right = (x) => (x.bad.length ? x.bad.includes(picks[x.id]) : picks[x.id] === 'ok');
  const done = diffs.filter((x) => picks[x.id] !== undefined);
  return (
    <figure class="lab p7-fig not-content">
      <div class="lab-top"><p class="case">Change {i + 1} of {diffs.length}</p>{done.length > 0 && <p class="case">{done.filter(right).length} of {done.length} judged right</p>}</div>
      <div class="chat"><p class="says">{d.ask}</p></div>
      <div class="p7-diff" role="group" aria-label={`Change to ${d.file}`}>
        <p>{d.file}</p>
        {d.lines.map((l, k) => <button type="button" key={k} disabled={!open} class={`${l[0] === '+' ? 'add' : l[0] === '-' ? 'del' : ''} ${!open && d.bad.includes(k) ? 'bad' : ''} ${pick === k ? 'mine' : ''}`} onClick={() => setPicks({ ...picks, [d.id]: k })}><code>{l || ' '}</code></button>)}
      </div>
      {open ? <div class="lab-foot"><button type="button" class="go" onClick={() => setPicks({ ...picks, [d.id]: 'ok' })}>Looks good, merge it</button><p>Or tap the line that worries you.</p></div>
        : <div class="p7-reveal" aria-live="polite">
          <p><strong>{right(d) ? 'Yes.' : 'Look again.'} {d.name}.</strong> {d.why}</p>
          <p class="case">An AI reviewer {d.bad.length ? 'found this problem' : 'approved this change'}</p>
          <div class="p7-table dots plain"><div><span>When told what the change was for</span><Dots n={d.told.n} on="right" /></div><div><span>When shown only the change</span><Dots n={d.blind.n} on="right" /></div>{d.narrow && <div><span>When asked: “Whose transcripts can a signed-in student download?”</span><Dots n={d.narrow} on="right" /></div>}</div>
          <p class="sub">One comment, when told: “{d.told.sample}”</p>
          <button type="button" class="go" onClick={() => { if (i === diffs.length - 1) setPicks({}); setI((i + 1) % diffs.length); }}>{i === diffs.length - 1 ? 'Start again' : 'Next change'}</button>
        </div>}
    </figure>
  );
}
