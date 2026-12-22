import { useState } from 'preact/hooks';
import speed from '../../data/part8/speed.json';
import { Slider } from '../ui.jsx';

const { prefill, decode } = speed;
const secs = (s) => (s < 1 ? `${Math.round(s * 1000)} ms` : s < 60 ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);

export default function Prefill() {
  const [read, setRead] = useState(1000);
  const [write, setWrite] = useState(100);
  const a = read / prefill;
  const b = write / decode;
  const share = (a / (a + b)) * 100;
  return (
    <figure class="lab not-content">
      <div class="sliders">
        <Slider label="Prompt" min={50} max={8000} step={50} value={read} onInput={setRead} format={(v) => `${v.toLocaleString('en-US')} tokens`} />
        <Slider label="Answer" min={10} max={1000} step={10} value={write} onInput={setWrite} format={(v) => `${v.toLocaleString('en-US')} tokens`} />
      </div>
      <div class="p8-time" role="img" aria-label={`Prefill takes ${secs(a)} and decode takes ${secs(b)}`}>
        <span class="pre" style={{ width: `${share}%` }} /><span class="dec" style={{ width: `${100 - share}%`, '--n': Math.min(write, 60) }} />
      </div>
      <div class="p8-tiles">
        <div><strong>{secs(a)}</strong>prefill, all {read.toLocaleString('en-US')} tokens in big steps</div>
        <div class="mark"><strong>{secs(b)}</strong>decode, {write.toLocaleString('en-US')} steps, one token each</div>
        <div><strong>{secs(a + b)}</strong>until the answer is complete</div>
      </div>
    </figure>
  );
}
