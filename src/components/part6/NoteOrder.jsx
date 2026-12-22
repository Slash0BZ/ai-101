import { useState } from 'preact/hooks';
import data from '../../data/part6/order.json';
import { Seg } from '../ui.jsx';

const DATES = [{ value: true, label: 'With dates' }, { value: false, label: 'Without dates' }];
const ORDER = [{ value: 'old', label: 'Oldest first' }, { value: 'new', label: 'Newest first' }];
const about = (n) => /credits|changed to|computer/i.test(n);

export default function NoteOrder() {
  const [dated, setDated] = useState(true);
  const [order, setOrder] = useState('old');
  const notes = order === 'old' ? data.notes : [...data.notes].reverse();
  const a = data.answers[(dated ? 'dated' : 'undated') + (order === 'new' ? ', newest first' : '')];
  const ok = a.credits.includes('15');
  return (
    <figure class="lab not-content">
      <div class="p6-switches"><Seg label="Dates" options={DATES} value={dated} onChange={setDated} /><Seg label="Order of the notes" options={ORDER} value={order} onChange={setOrder} /></div>
      <div class="p6-memory p6-all"><p class="sub">The same notes, after the chat on Feb 2</p>
        <ul>{notes.map((n) => <li key={n} class={about(n) ? 'new' : ''}>{dated ? n : n.replace(/^\[.*?\] /, '')}</li>)}</ul></div>
      <div class="chat" aria-live="polite"><p class="says">How many credits am I taking right now?</p><p class="says bot">{a.credits}</p><p class="says">What’s my major?</p><p class="says bot">{a.major}</p></div>
      <p class={`check ${ok ? 'yes' : 'no'}`}><span aria-hidden="true">{ok ? '✓' : '✕'}</span><span class="grow">{ok ? 'Both are current.' : 'Both answers are from September.'}</span></p>
    </figure>
  );
}
