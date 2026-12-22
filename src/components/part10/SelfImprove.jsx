import { useState } from 'preact/hooks';
import data from '../../data/part10/harness.json';

const { rounds } = data;

export default function SelfImprove() {
  const [k, setK] = useState(0);
  const r = rounds[k];
  const notes = rounds.slice(1, k + 1).filter((x) => x.kept).map((x) => x.note);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">{k === 0 ? 'Before the first round' : `Round ${k} of ${rounds.length - 1}`}</p>
        <div class="lab-actions"><button type="button" onClick={() => setK(0)} disabled={k === 0}>Start over</button></div></div>
      <div class="p10-rounds" role="img" aria-label={rounds.slice(0, k + 1).map((x, i) => `Round ${i}: practice ${x.practice}, unseen ${x.heldOut}`).join('. ')}>
        {rounds.map((x, i) => (
          <div key={i} class={`${i > k ? 'later' : ''} ${x.kept ? 'kept' : 'cut'}`}>
            <span class="pair"><i class="a" style={{ height: `${i > k ? 0 : (x.practice / data.practice) * 100}%` }} /><i class="b" style={{ height: `${i > k ? 0 : (x.heldOut / data.heldOut) * 100}%` }} /></span>
            <small>{i === 0 ? 'Start' : i > k ? i : x.kept ? 'Kept' : 'No'}</small>
          </div>
        ))}
      </div>
      <p class="legend"><span><i class="p10-k-main" />Practice messages, out of {data.practice}</span><span><i class="p10-k-goal2" />Messages it never saw, out of {data.heldOut}</span></p>
      <div class="p10-round" aria-live="polite">
        {k === 0 ? <p>With no notes, the model sorts {r.practice} of {data.practice} practice messages correctly, and {r.heldOut} of {data.heldOut} others.</p> : <>
          <p class="sub">It looked at {r.shown.length === 1 ? 'a mistake' : 'some mistakes'} and proposed this note:</p>
          <blockquote>{r.note}</blockquote>
          <p><strong>{r.practice} of {data.practice} on practice{r.kept ? ', so the note stays.' : ', which is no better. The note goes.'}</strong> On unseen messages it gets {r.heldOut}.{!r.kept && r.broke.length > 0 && ` It broke “${r.broke[0].m}”, which now goes to ${r.broke[0].a}.`}</p></>}
      </div>
      <div class="lab-foot"><button type="button" class="go" onClick={() => setK(k + 1)} disabled={k === rounds.length - 1}>{k === 0 ? 'Let it improve itself' : 'Next round'}</button>
        <p>{notes.length === 0 ? 'No notes yet.' : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} kept so far.`}</p></div>
    </figure>
  );
}
