import { useState } from 'preact/hooks';
import data from '../../data/part3/form.json';
import { Seg } from '../ui.jsx';
import { media } from './media.js';

export default function Form() {
  const [view, setView] = useState('ocr');
  const [flags, setFlags] = useState({});
  const [done, setDone] = useState(false);
  const rows = data[view];
  const wrong = rows.filter((r) => !r.ok);
  const change = (v) => { setView(v); setFlags({}); setDone(false); };
  const found = rows.filter((r, i) => !r.ok && flags[i]).length;
  const false_ = rows.filter((r, i) => r.ok && flags[i]).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Reader" value={view} onChange={change} options={[{ value: 'ocr', label: 'Classic OCR' }, { value: 'md', label: 'Model: copy the page' }, { value: 'json', label: 'Model: fill in fields' }]} /></div>
      <div class="p3-form">
        <img src={media('form.webp')} alt="A scanned fee statement for Maya Okafor. The library fine is crossed out by hand, the total of 2,992.50 is corrected to 2,980.00, the box for three parts is ticked, and a stamp says received 14 December 2026." width="900" height="960" loading="lazy" />
        <div>
          <p class="case">Tap every line that you would not trust.</p>
          <ul>
            {rows.map((r, i) => (
              <li key={i}><button type="button" aria-pressed={!!flags[i]} disabled={done} class={done ? (r.ok ? (flags[i] ? 'over' : '') : 'bad') : ''} onClick={() => setFlags({ ...flags, [i]: !flags[i] })}>{r.k && <small>{r.k}</small>}{r.v}</button>
                {done && r.why && <p>{r.why}</p>}</li>
            ))}
          </ul>
          <div class="lab-foot"><button type="button" class="go" disabled={done} onClick={() => setDone(true)}>Check my reading</button>
            <p aria-live="polite">{done ? (wrong.length ? <>You caught {found} of {wrong.length}{false_ ? `, and flagged ${false_} that ${false_ > 1 ? 'are' : 'is'} fine` : ''}.</> : <>Every line is right{false_ ? ', so your flags were false alarms' : ''}.</>) : ''}</p></div>
        </div>
      </div>
    </figure>
  );
}
