import { useState } from 'preact/hooks';

const MARKS = [{ id: 'good', label: 'Backed up' }, { id: 'ask', label: 'Needs a question' }, { id: 'none', label: 'Cannot be tested' }];
const CLAIMS = [
  { t: 'Orbit 3 scores 94% on SWE-bench Verified, a new record.', m: 'ask', why: 'The test is public, so its answers may be in the training text, and the best models already sit close together near the top. Ask for a private test, and for the score of the model you use today, run in the same harness.' },
  { t: 'An outside lab ran it on 400 private tasks. It finished 61%, and our last model finished 48%. The full report is linked.', m: 'good', why: 'Someone else ran it, on tasks the model cannot have seen, against a fair comparison, with enough tasks to trust the gap. Read the report, but this is what evidence looks like.' },
  { t: 'It worked for 30 hours without stopping.', m: 'ask', why: 'Running for a long time is not the same as finishing something long. Ask what it finished, how often that works, and who checked the result.' },
  { t: 'It truly understands your business.', m: 'none', why: 'No result could show this to be false, so it tells you nothing. Skip it and look for a sentence with a number in it.' },
  { t: 'It costs ten times less per token.', m: 'ask', why: 'You pay per finished task. A model that thinks longer or fails more often can cost more at a lower price. Ask for the cost of one solved task.' },
  { t: 'In our tests it tampered with its own checks in 4% of coding tasks. The system card has examples.', m: 'good', why: 'A company gains nothing by making this up, and it gives you a number and examples to check. It is also the sentence that matters most for your harness.' },
];

export default function Launch() {
  const [picks, setPicks] = useState({});
  const [on, setOn] = useState(0);
  const done = Object.keys(picks).length, right = CLAIMS.filter((c, i) => picks[i] === c.m).length;
  const c = CLAIMS[on], mine = picks[on];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">An announcement, sentence by sentence</p><p class="case">{done ? `${right} of ${done}` : ''}</p></div>
      <div class="p10-post">
        <h4>Introducing Orbit 3</h4>
        {CLAIMS.map((x, i) => <button type="button" key={i} aria-pressed={i === on} class={picks[i] ? 'read' : ''} onClick={() => setOn(i)}>{x.t}{picks[i] && <i>{MARKS.find((k) => k.id === x.m).label}</i>}</button>)}
      </div>
      <p class="case">Sentence {on + 1}: what is it worth?</p>
      <div class="kinds" role="group" aria-label="Your judgment">{MARKS.map((k) => <button type="button" key={k.id} disabled={!!mine} class={mine ? (k.id === c.m ? 'is-right' : k.id === mine ? 'is-wrong' : '') : ''} onClick={() => setPicks({ ...picks, [on]: k.id })}>{k.label}</button>)}</div>
      {mine && <div class="lab-foot"><p aria-live="polite">{c.why}</p>{done < CLAIMS.length && <button type="button" class="go" onClick={() => setOn(CLAIMS.findIndex((_, i) => i !== on && !picks[i]))}>Next sentence</button>}</div>}
    </figure>
  );
}
