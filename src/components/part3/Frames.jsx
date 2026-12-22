import { useEffect, useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { media } from './media.js';

const SETS = {
  fr: { n: 8, first: 0, about: 'Every frame matches the prompt. Together they are eight different boats on eight different lakes.' },
  ch: { n: 13, first: 0, about: 'The boat stays the same boat, but it never sails. Small errors pile up instead: compare the trees and the hills in the first and last frames.' },
};

export default function Frames() {
  const [k, setK] = useState('fr');
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const s = SETS[k];
  useEffect(() => { if (!on) return; const id = setInterval(() => setI((x) => (x + 1) % s.n), 260); return () => clearInterval(id); }, [on, k]);
  const file = (j) => (k === 'ch' && j ? `ch-${j}.webp` : k === 'ch' ? 'fr-0.webp' : `fr-${j}.webp`);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Method" value={k} onChange={(v) => { setK(v); setI(0); }} options={[{ value: 'fr', label: 'Each frame from scratch' }, { value: 'ch', label: 'Each frame from the last one' }]} /></div>
      <div class="p3-frame">{Array.from({ length: s.n }, (_, j) => <img key={file(j)} src={media(file(j))} style={{ visibility: i === j ? 'visible' : 'hidden' }} alt={i === j ? `Frame ${j + 1} of ${s.n}: a sailboat on a lake` : ''} width="480" height="480" />)}</div>
      <div class="lab-foot"><button type="button" class="go" onClick={() => setOn(!on)}>{on ? 'Pause' : 'Play'}</button>
        <div class="p3-dots" role="group" aria-label="Frame">{Array.from({ length: s.n }, (_, j) => <button type="button" key={j} aria-label={`Frame ${j + 1}`} aria-pressed={i === j} onClick={() => { setOn(false); setI(j); }} />)}</div></div>
      <p>{s.about}</p>
    </figure>
  );
}
