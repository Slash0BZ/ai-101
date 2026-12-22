import { useState } from 'preact/hooks';
import runs from '../../data/part9/screens.json';
import { Seg } from '../ui.jsx';

/** A tiny renderer: the app owns these components, and the model only chooses and fills them. */
function Part({ id, parts, onSend }) {
  const c = parts.find((p) => p.id === id);
  if (!c) return null;
  const kids = () => c.children.map((k) => <Part key={k} id={k} parts={parts} onSend={onSend} />);
  switch (c.component) {
    case 'Column': return <div class="col">{kids()}</div>;
    case 'Row': return <div class="row">{kids()}</div>;
    case 'Card': return <div class="card"><Part id={c.child} parts={parts} onSend={onSend} /></div>;
    case 'Text': return <p>{c.text}</p>;
    case 'TextField': return <label>{c.label}<input /></label>;
    case 'CheckBox': return <label class="tick"><input type="checkbox" />{c.label}</label>;
    case 'ChoicePicker': return <label>{c.label}<select>{c.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
    case 'Button': return <button type="button" onClick={() => onSend(c.action.event.name)}>{parts.find((p) => p.id === c.child)?.text}</button>;
    default: return null;
  }
}

export default function Screens() {
  const [id, setId] = useState(runs[0].id);
  const [view, setView] = useState('screen');
  const [sent, setSent] = useState('');
  const r = runs.find((x) => x.id === id);
  return (
    <figure class="lab not-content">
      <Seg label="Request" options={runs.map((x) => ({ value: x.id, label: x.name }))} value={id} onChange={(v) => { setId(v); setSent(''); }} />
      <p class="says">{r.q}</p>
      <Seg label="View" options={[{ value: 'screen', label: 'What the student sees' }, { value: 'code', label: 'What the model wrote' }]} value={view} onChange={setView} />
      {view === 'screen' ? <div class="p9-screen" key={id}><Part id="root" parts={r.parts} onSend={setSent} /></div>
        : <pre class="p9-code" tabindex="0">{`[\n${r.parts.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]`}</pre>}
      <p aria-live="polite">{sent ? <><strong>The app received the event “{sent}”.</strong> The app decides what to do with it. The model cannot run anything here.</> : r.note}</p>
    </figure>
  );
}
