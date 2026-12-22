import { useState } from 'preact/hooks';
import data from '../../data/part3/size.json';
import { Seg, Slider } from '../ui.jsx';
import { media } from './media.js';

const ASK = [
  { value: 'room', label: 'Room', q: 'Which room is Chemistry 120 in?' },
  { value: 'time', label: 'Time', q: 'What time does Statistics 201 start?' },
  { value: 'note', label: 'Small note', q: 'What does the smallest note at the bottom say?' },
];

export default function Patches() {
  const [n, setN] = useState(2);
  const [k, setK] = useState('room');
  const [grid, setGrid] = useState(true);
  const s = data[n];
  const a = s[k];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Question" value={k} onChange={setK} options={ASK} />
        <div class="lab-actions"><button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>{grid ? 'Hide the patches' : 'Show the patches'}</button></div></div>
      <Slider label="Picture size" min={0} max={data.length - 1} step={1} value={n} onInput={setN} format={() => `${s.w} × ${s.h}, ${s.tokens.toLocaleString('en-US')} tokens`} />
      <div class="p3-patch">
        <img src={media(`size-${s.w}.webp`)} alt={`A spring timetable, ${s.w} pixels wide`} width="1344" height="960" />
        {grid && <i style={{ backgroundSize: `${3200 / s.w}% ${3200 / s.h}%` }} />}
      </div>
      <div class="p3-seq" aria-label={`${s.tokens} image tokens followed by the words of the question`} role="img">
        {Array.from({ length: Math.min(s.tokens, 40) }, (_, i) => <i key={i} />)}{s.tokens > 40 && <span>+ {(s.tokens - 40).toLocaleString('en-US')}</span>}
        {ASK.find((x) => x.value === k).q.split(' ').map((w, i) => <b key={i}>{w}</b>)}
      </div>
      <div class={`check ${a.ok ? '' : 'no'}`} aria-live="polite"><span>{a.ok ? '✓' : '✕'}</span><p>The model answers: <strong>{a.a}</strong></p></div>
      <figcaption>Each square is one patch. Real answers from Qwen3.5 4B, asked at each size.</figcaption>
    </figure>
  );
}
