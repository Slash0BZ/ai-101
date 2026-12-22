import { useState } from 'preact/hooks';
import data from '../../data/part3/mark.json';
import { media } from './media.js';

export default function Mark() {
  const [i, setI] = useState(0);
  const c = data[i];
  return (
    <figure class="lab not-content">
      <p class="case">What happened to the file on its way to you?</p>
      <div class="p3-point p3-mark">
        <div class="p3-asks" role="group" aria-label="What happened">{data.map((d, j) => <button type="button" key={d.id} aria-pressed={i === j} onClick={() => setI(j)}>{d.label}</button>)}</div>
        <div><img src={media(`mark-${c.id}.webp`)} alt={`The picture after: ${c.label}`} width="400" height="400" />
          <div class={`check ${c.meta ? '' : 'no'}`}><span>{c.meta ? '✓' : '✕'}</span><p><strong>Label in the file:</strong> {c.meta ? 'found' : 'gone'}</p></div>
          <div class={`check ${c.found ? '' : 'no'}`}><span>{c.found ? '✓' : '✕'}</span><p><strong>Watermark in the pixels:</strong> {c.found ? 'found' : 'not found'}, {c.bits} of 32 bits match</p></div>
          <p class="sub" aria-live="polite">{c.note}</p></div>
      </div>
      <figcaption>Guessing at random matches about 16 of 32 bits. We count 28 or more as found.</figcaption>
    </figure>
  );
}
