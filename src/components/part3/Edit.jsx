import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import { media } from './media.js';

const ST = [30, 45, 60, 75, 90];
const NOTE = ['', '', '', '', ''];

export default function Edit({ notes = NOTE }) {
  const [n, setN] = useState(1);
  const [v, setV] = useState('pic');
  return (
    <figure class="lab not-content">
      <p class="tape small">Make it winter, with deep snow.</p>
      <Slider label="Noise added before redrawing" min={0} max={4} step={1} value={n} onInput={setN} format={(x) => `${ST[x]}%`} />
      <div class="p3-pair">
        <div><img src={media('edit-src.webp')} alt="A bench and a red bicycle in front of a brick library in summer" width="480" height="480" /><p>Original</p></div>
        <div><img src={media(v === 'pic' ? `edit-${ST[n]}.webp` : `edit-${ST[n]}-diff.webp`)} alt={v === 'pic' ? `The edited picture at ${ST[n]}%` : 'Bright areas changed the most'} width="480" height="480" /><p>{v === 'pic' ? 'Edited' : 'What changed (bright = more)'}</p></div>
      </div>
      <div class="lab-foot"><Seg label="View" value={v} onChange={setV} options={[{ value: 'pic', label: 'Picture' }, { value: 'diff', label: 'What changed' }]} /><p aria-live="polite">{notes[n]}</p></div>
    </figure>
  );
}
