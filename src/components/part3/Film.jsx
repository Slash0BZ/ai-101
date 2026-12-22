import { useState } from 'preact/hooks';
import data from '../../data/part3/film.json';
import { Slider } from '../ui.jsx';
import { media } from './media.js';

export default function Film() {
  const [n, setN] = useState(1);
  const r = data[n];
  return (
    <figure class="lab not-content">
      <video class="p3-video" src={media('film.mp4')} controls muted playsInline preload="metadata" aria-label="Twelve seconds of a street. A green car passes, then a cyclist in under a second, then a yellow car, then a white car." />
      <Slider label="Frames" min={0} max={data.length - 1} step={1} value={n} onInput={setN} format={() => `${r.every}, ${r.tok} tokens`} />
      <ol class="p3-frames" style={{ '--n': Math.min(12, r.frames.length) }}>{r.frames.map((f) => <li key={f}><img src={media(`f-${f}.webp`)} alt={`Frame at ${(f / 8).toFixed(1)} seconds`} width="128" height="75" loading="lazy" /></li>)}</ol>
      <div class="p3-qa" aria-live="polite">
        {r.qa.map((x) => <div key={x.q}><p class="sub">{x.q}</p><div class={`check ${x.ok ? '' : 'no'}`}><span>{x.ok ? '✓' : '✕'}</span><p>{x.a}</p></div></div>)}
      </div>
    </figure>
  );
}
