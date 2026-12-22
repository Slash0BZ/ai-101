import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

const O = [150, 170];
const tip = (deg, len) => [O[0] + Math.cos((deg * Math.PI) / 180) * len, O[1] - Math.sin((deg * Math.PI) / 180) * len];

export default function Angle() {
  const [deg, setDeg] = useState(35);
  const [len, setLen] = useState(120);
  const cos = Math.cos((deg * Math.PI) / 180);
  const a = tip(0, 120), b = tip(deg, len), arc = tip(deg, 40);
  const word = cos > 0.9 ? 'Nearly the same direction.' : cos > 0.35 ? 'Partly the same direction.' : cos > -0.35 ? 'At a right angle the score is 0: nothing in common.' : 'Opposite directions. Real text embeddings rarely get here.';
  return (
    <figure class="lab not-content p2-angle">
      <svg viewBox="0 0 300 200" role="img" aria-label={`Two arrows ${deg} degrees apart, cosine similarity ${cos.toFixed(2)}`}>
        <defs>{['a', 'b'].map((k) => <marker key={k} id={`p2-${k}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" class={k} /></marker>)}</defs>
        <path class="arc" d={`M${O[0] + 40} ${O[1]}A40 40 0 0 0 ${arc[0]} ${arc[1]}`} />
        <line class="a" x1={O[0]} y1={O[1]} x2={a[0]} y2={a[1]} marker-end="url(#p2-a)" />
        <line class="b" x1={O[0]} y1={O[1]} x2={b[0]} y2={b[1]} marker-end="url(#p2-b)" />
      </svg>
      <div class="p2-side">
        <p class="p2-big"><small>Cosine similarity</small>{cos.toFixed(2).replace('-0.00', '0.00')}</p>
        <p aria-live="polite">{word}</p>
        <Slider label="Angle" min={0} max={180} step={1} value={deg} onInput={setDeg} format={(v) => `${v}°`} />
        <Slider label="Length of the yellow arrow" min={40} max={140} step={1} value={len} onInput={setLen} />
      </div>
    </figure>
  );
}
