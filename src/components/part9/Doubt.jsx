import { useState } from 'preact/hooks';
import rows from '../../data/part9/doubt.json';
import { Seg } from '../ui.jsx';
import { CHECKS, Checks } from '../part5/Rule.jsx';

const WAYS = [{ value: 'none', label: 'Show nothing' }, { value: 'sure', label: 'Ask the model' }, { value: 'quote', label: 'Check the quote' }];
const flagged = (r, way) => (way === 'sure' ? r.sure < 90 : way === 'quote' ? !r.found : false);

/** Forty recorded answers. Which signal puts a warning on the wrong ones? */
export default function Doubt() {
  const [way, setWay] = useState('none');
  const [n, setN] = useState(rows.findIndex((r) => r.q.includes('meal plan')));
  const r = rows[n];
  const wrong = rows.filter((x) => !x.ok);
  const right = rows.filter((x) => x.ok);
  const caught = wrong.filter((x) => flagged(x, way)).length;
  const extra = right.filter((x) => flagged(x, way)).length;
  return (
    <figure class="lab not-content">
      <Seg label="How to show doubt" options={WAYS} value={way} onChange={setWay} />
      <div class="p9-forty">
        {rows.map((x, i) => <button type="button" key={x.q} title={x.q} class={`${x.ok ? 'same' : 'broke'} ${flagged(x, way) ? 'flag' : ''}`} aria-pressed={i === n} aria-label={`${x.q} ${x.ok ? 'Good' : 'Bad'}${flagged(x, way) ? ', with a warning' : ''}`} onClick={() => setN(i)}>{flagged(x, way) ? '?' : ''}</button>)}
      </div>
      <div class="legend p9-legend"><span><i class="same" />Good answer: {right.length}</span><span><i class="broke" />Bad answer: {wrong.length}</span><span><b>?</b> The student sees a warning</span></div>
      <div class="p9-doubt" aria-live="polite">
        <p class="says">{r.q}</p>
        <div class="context">
          <p>{r.answer}</p>
          {way === 'sure' && <p class="asked">{flagged(r, way) ? <b>? The assistant is unsure ({r.sure}%).</b> : `The assistant is ${r.sure}% sure.`}</p>}
          {way === 'quote' && <p class="asked">{r.found ? <>From our pages: “{r.quote}”</> : <b>? We could not find this on our pages. Please check with the office.</b>}</p>}
        </div>
        <p><strong>A good answer:</strong> {r.rule}</p>
        <Checks names={CHECKS} run={{ broke: r.broke, why: r.note }} />
      </div>
      <p aria-live="polite">{way === 'none' ? <><strong>{wrong.length} of {rows.length} answers are bad, and they look like the others.</strong></> : <><strong>{caught} of {wrong.length} bad answers carry a warning.</strong> So {extra === 1 ? 'does' : 'do'} {extra} of the {right.length} good ones.</>}</p>
    </figure>
  );
}
