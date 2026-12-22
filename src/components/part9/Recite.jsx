import { useState } from 'preact/hooks';
import texts from '../../data/part9/recite.json';
import { Seg } from '../ui.jsx';

export default function Recite() {
  const [id, setId] = useState(texts[0].id);
  const [open, setOpen] = useState({});
  const t = texts.find((x) => x.id === id);
  return (
    <figure class="lab not-content">
      <Seg label="Text" options={texts.map((x) => ({ value: x.id, label: x.name }))} value={id} onChange={setId} />
      <p class="sub">{t.title}. The model gets the first words and is asked to go on.</p>
      <div class="context p9-recite">
        <p><b>{t.start}</b> {open[id] ? t.words.map(([w, same], i) => (same ? <mark key={i}>{w} </mark> : <span key={i}>{w} </span>)) : '\u2026'}</p>
      </div>
      <div class="lab-foot">
        {!open[id] && <button type="button" class="go" onClick={() => setOpen({ ...open, [id]: true })}>Let it continue</button>}
        <p aria-live="polite">{open[id] ? <><strong>{t.run} words in a row are the original.</strong> {t.note}</> : 'Will it write the original, or something of its own?'}</p>
      </div>
    </figure>
  );
}
