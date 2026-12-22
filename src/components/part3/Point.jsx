import { useState } from 'preact/hooks';
import data from '../../data/part3/point.json';
import { media } from './media.js';

export default function Point() {
  const [i, setI] = useState(0);
  const c = data[i];
  return (
    <figure class="lab not-content">
      <div class="p3-point">
        <div class="p3-photo"><img src={media('desk.webp')} alt="A desk from above: laptop, notebook, two pairs of glasses, several cups, plants and pencils." width="1024" height="1024" loading="lazy" />
          {c.boxes.map((b, j) => <i key={`${i}-${j}`} style={{ left: `${b[0] / 10}%`, top: `${b[1] / 10}%`, width: `${(b[2] - b[0]) / 10}%`, height: `${(b[3] - b[1]) / 10}%` }} />)}</div>
        <div>
          <p class="case">Find…</p>
          <div class="p3-asks" role="group" aria-label="What to find">{data.map((d, j) => <button type="button" key={j} aria-pressed={i === j} onClick={() => setI(j)}>{d.q}</button>)}</div>
          <p aria-live="polite">{c.note}</p>
        </div>
      </div>
      <figcaption>The boxes are drawn from the coordinates that the model wrote. The picture was made by an image model, which is why some objects look odd.</figcaption>
    </figure>
  );
}
