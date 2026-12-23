import { useState } from 'preact/hooks';
import data from '../data/demo-day.json';
import { CHECKS, Checks, Rule } from './part5/Rule.jsx';

const { demo, day } = data;

export default function DemoDay() {
  const [open, setOpen] = useState(false);
  const [n, setN] = useState(0);
  const [calls, setCalls] = useState({});
  const list = open ? day : demo;
  const c = list[n];
  const call = calls[c.id];
  const judged = day.filter((d) => calls[d.id]);
  const good = judged.filter((d) => d.ok).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">{open ? 'The first day with real students' : 'The demo'}</p>
        {open && <p class="case">{judged.length ? `${good} of ${judged.length} answers passed` : `${day.length} questions came in`}</p>}</div>
      <div class="inbox">
        <ul>
          {list.map((d, i) => <li key={d.id}><button type="button" aria-pressed={i === n} onClick={() => setN(i)}>{d.q}{open && calls[d.id] && <i class={d.ok ? 'ok' : ''}>{d.ok ? '\u2713' : '\u2715'}</i>}</button></li>)}
        </ul>
        <div class="reply">
          <div class="chat"><p class="says">{c.q}</p><p class="says bot">{c.a}</p></div>
          {!open && <><Rule q={c} /><Checks names={CHECKS} run={{ broke: c.broke, why: c.note }} /></>}
          {open && <Rule q={c} />}
          {open && !call && <><p class="case">Does the answer pass all three checks?</p><div class="kinds"><button type="button" onClick={() => setCalls({ ...calls, [c.id]: 'ok' })}>Yes, let it through</button><button type="button" onClick={() => setCalls({ ...calls, [c.id]: 'no' })}>No, hold it back</button></div></>}
          {open && call && <div aria-live="polite"><p class="case">{(call === 'ok') === c.ok ? 'Right.' : 'Look again.'} {c.ok ? 'It passes all three.' : 'It doesn’t pass.'}</p><Checks names={CHECKS} run={{ broke: c.broke, why: c.note }} /></div>}
        </div>
      </div>
      <div class="lab-foot">
        {!open ? <><button type="button" class="go" onClick={() => { setOpen(true); setN(0); }}>Open it to students</button><p>Three questions, three good answers. Read them, then let the students in.</p></>
          : <>{call && n < day.length - 1 && <button type="button" class="go" onClick={() => setN(n + 1)}>Next question</button>}<p aria-live="polite">{judged.length === day.length ? `You’ve judged all ${day.length}. ${good} passed and ${day.length - good} didn’t, and the demo gave no hint of it.` : 'Judge each answer before you see the verdict.'}</p></>}
      </div>
    </figure>
  );
}
