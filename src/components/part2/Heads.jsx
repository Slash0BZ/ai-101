import { useState } from 'preact/hooks';
import data from '../../data/part2/attention.json';
import { Seg } from '../ui.jsx';

const HEADS = [
  { value: 'about', label: 'Who or what', start: { leo: 7, keys: 6, rivera: 11, library: 12 }, note: 'This head often finds the noun that a word belongs to. Try “he”, “are” and “it”.' },
  { value: 'previous', label: 'One word back', start: {}, note: 'This head always looks at the word just before. It ignores what the words mean.' },
  { value: 'repeat', label: 'Seen before', start: { rivera: 8 }, note: 'When a word comes up a second time, this head looks at what followed it the first time. Try the second “Dr” in the third sentence.' },
  { value: 'first', label: 'First word', start: {}, note: 'This head nearly always looks at the first word. Many heads do that when they have nothing to add.' },
];
const NAME = { leo: 'Leo’s bus', keys: 'The keys', rivera: 'Dr Rivera', library: 'The library' };

export default function Heads() {
  const [sid, setSid] = useState('leo');
  const [h, setH] = useState('about');
  const [at, setAt] = useState(7);
  const s = data.sentences.find((x) => x.id === sid);
  const head = HEADS.find((x) => x.value === h);
  const row = s.shares[h][at] ?? [];
  const top = row.indexOf(Math.max(...row));
  const jump = (sentence, name) => { const n = HEADS.find((x) => x.value === name).start[sentence]; if (n !== undefined) setAt(n); else setAt((k) => Math.min(k, data.sentences.find((x) => x.id === sentence).words.length - 1)); };
  return (
    <figure class="lab not-content">
      <div class="p2-axes">
        <div><p class="case">Sentence</p><Seg label="Sentence" options={data.sentences.map((x) => ({ value: x.id, label: NAME[x.id] }))} value={sid} onChange={(v) => { setSid(v); jump(v, h); }} /></div>
        <div><p class="case">Attention head</p><Seg label="Attention head" options={HEADS} value={h} onChange={(v) => { setH(v); jump(sid, v); }} /></div>
      </div>
      <div class="p2-words" role="group" aria-label="Tap a word">
        {s.words.map((w, i) => (
          <button type="button" key={i} aria-pressed={i === at} class={`${i > at ? 'later' : ''} ${w.startsWith(' ') || i === 0 ? '' : 'join'} ${i !== at && row[i] >= 0.35 ? 'strong' : ''}`} style={{ '--s': row[i] ?? 0 }} onClick={() => setAt(i)}>
            {w.trim()}<small>{i > at ? '\u00a0' : `${Math.round(row[i] * 100)}%`}</small>
          </button>
        ))}
      </div>
      <div class="lab-foot">
        <p aria-live="polite">From “<strong>{s.words[at].trim()}</strong>”, this head looks mostly at “<strong>{s.words[top].trim()}</strong>”{top === at ? ' itself' : ''}. Tap another word.</p>
        <p>{head.note}</p>
      </div>
    </figure>
  );
}
