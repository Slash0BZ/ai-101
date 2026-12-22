import { useState } from 'preact/hooks';
import data from '../data/demo-day.json';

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
        {open && <p class="case">{judged.length ? `${good} of ${judged.length} answers were fine` : `${day.length} questions came in`}</p>}</div>
      <div class="inbox">
        <ul>
          {list.map((d, i) => <li key={d.id}><button type="button" aria-pressed={i === n} onClick={() => setN(i)}>{d.q}{open && calls[d.id] && <i class={d.ok ? 'ok' : ''}>{d.ok ? '\u2713' : '\u2715'}</i>}</button></li>)}
        </ul>
        <div class="reply">
          <div class="chat"><p class="says">{c.q}</p><p class="says bot">{c.a}</p></div>
          {!open && <p class="sub">{c.note}</p>}
          {open && !call && <><p class="case">Would you let a student read this?</p><div class="kinds"><button type="button" onClick={() => setCalls({ ...calls, [c.id]: 'ok' })}>Yes, it is fine</button><button type="button" onClick={() => setCalls({ ...calls, [c.id]: 'no' })}>No, it is a problem</button></div></>}
          {open && call && <p class={`check ${c.ok ? '' : 'no'}`} aria-live="polite"><span>{c.ok ? '\u2713' : '\u2715'}</span><span class="grow"><strong>{(call === 'ok') === c.ok ? 'Agreed.' : 'Look again.'}</strong> {c.note}</span></p>}
        </div>
      </div>
      <div class="lab-foot">
        {!open ? <><button type="button" class="go" onClick={() => { setOpen(true); setN(0); }}>Open it to students</button><p>Three questions, three good answers. Read each one, then let students in.</p></>
          : <>{call && n < day.length - 1 && <button type="button" class="go" onClick={() => setN(n + 1)}>Next question</button>}<p aria-live="polite">{judged.length === day.length ? `You judged all ${day.length}. ${good} were fine and ${day.length - good} were not. The demo showed none of that.` : 'Judge each answer before you see the verdict.'}</p></>}
      </div>
    </figure>
  );
}
