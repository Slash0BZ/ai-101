import { useState } from 'preact/hooks';
import rag from '../data/rag.json';
import answers from '../data/rag-answers.json';

const STAGES = [
  { id: 'source', label: 'The pages', hint: 'Missing, wrong or out of date' },
  { id: 'search', label: 'Cutting and search', hint: 'The answer never reached the model' },
  { id: 'model', label: 'The model', hint: 'It had the answer and missed it' },
  { id: 'none', label: 'Nothing broke', hint: 'This is the right behavior' },
];
const CASES = [
  { id: 'saturday|small|2', kind: 'search', truth: 'The library closes at 8 pm on Saturday.',
    why: 'Neither passage says 8 pm. The sentence with the hours was cut in half, and its second half came third in the ranking. The model filled the gap with the reading room\u2019s time. Longer passages, or sending three, would fix it.' },
  { id: 'refund|medium|1', kind: 'source', truth: 'The refund in week two is 60 percent.',
    why: 'Search and model both did their jobs. The passage really says 75 percent, but it comes from the archived 2024 policy, which was never removed. Fix the collection: delete old pages, or label them and filter by date.' },
  { id: 'saturday|small|5', kind: 'model', truth: 'The library closes at 8 pm on Saturday.',
    why: 'The answer is right there in the third passage, and the model still said midnight. The hours are split across two passages, with other times in between. Whole sentences, fewer passages or a stronger model would all help.' },
  { id: 'dog|medium|3', kind: 'none', truth: 'No page covers dogs in lectures.',
    why: 'Search always returns something, even when nothing fits. The model noticed that the passages do not answer the question and said so. That is what you want. The next step is to ask whether a page on animals should exist.' },
];

export default function TraceCases() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const c = CASES[n];
  const [qid, size, k] = c.id.split('|');
  const q = rag.questions.find((x) => x.id === qid);
  const set = rag.sizes[size];
  const sent = set.chunks.map((x, i) => ({ ...x, s: set.scores[qid][i] })).sort((a, b) => b.s - a.s).slice(0, Number(k));
  return (
    <figure class="lab not-content">
      <p class="case">Case {n + 1} of {CASES.length}</p>
      <div class="chat"><p class="says">{q.q}</p><p class="says bot">{answers.runs[c.id]?.text}</p></div>
      <p class="sub"><strong>The facts:</strong> {c.truth}</p>
      <div class="context">{sent.map((x, i) => <p key={i}><b>[{i + 1}] {rag.docs.find((d) => d.id === x.d).title}.</b> {x.t}</p>)}</div>
      <p class="case">Read what the model was given. Where did it break?</p>
      <div class="kinds stages" role="group" aria-label="Where it broke">
        {STAGES.map((s) => <button type="button" key={s.id} disabled={pick !== null} class={pick ? (s.id === c.kind ? 'is-right' : s.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(s.id)}>{s.label}<small>{s.hint}</small></button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.kind ? 'Right.' : `The answer is \u201c${STAGES.find((s) => s.id === c.kind).label}\u201d.`}</strong> {c.why}</p>
        <button type="button" class="go" onClick={() => { setN((n + 1) % CASES.length); setPick(null); }}>{n === CASES.length - 1 ? 'Start again' : 'Next case'}</button></div>}
    </figure>
  );
}
