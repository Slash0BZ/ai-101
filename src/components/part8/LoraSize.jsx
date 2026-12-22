import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

// Layer shapes come from each model's published configuration. The adapter sits on six layers per block.
const MODELS = [
  { value: '270m', label: '270M', params: 268e6, layers: 18, dim: 640, ff: 2048, out: 1024, kv: 256 },
  { value: '4b', label: '4B', params: 3.88e9, layers: 34, dim: 2560, ff: 10240, out: 2048, kv: 1024 },
  { value: '27b', label: '27B', params: 27e9, layers: 62, dim: 5376, ff: 21504, out: 4096, kv: 2048 },
];
const loraParams = (m, r) => m.layers * r * ((m.dim + m.out) + (m.dim + m.kv) + (m.out + m.dim) + 3 * (m.dim + m.ff));
const big = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million` : `${Math.round(n / 1e3)} thousand`);
const file = (n) => { const mb = (n * 2) / 1e6; return mb >= 1000 ? `${(mb / 1000).toFixed(1)} GB` : `${mb.toFixed(mb < 10 ? 1 : 0)} MB`; };

export default function LoraSize() {
  const [id, setId] = useState('4b');
  const [r, setR] = useState(8);
  const m = MODELS.find((x) => x.value === id);
  const n = loraParams(m, r);
  const side = 150;
  // The strips are drawn wider than true scale so that they can be seen at all.
  const w = 3 + r * 0.55;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Model size" options={MODELS} value={id} onChange={setId} /></div>
      <Slider label="Rank" min={1} max={64} step={1} value={r} onInput={setR} />
      <div class="p8-lora" role="img" aria-label={`A frozen square of weights plus two thin strips of rank ${r}`}>
        <div><i class="p8-frozen" style={{ width: `${side}px`, height: `${side}px` }} /><b>Original weights</b><small>{m.dim.toLocaleString('en-US')} by {m.ff.toLocaleString('en-US')}, frozen</small></div>
        <span>+</span>
        <div><div class="p8-strips"><i style={{ width: `${w}px`, height: `${side}px` }} /><i style={{ width: `${side}px`, height: `${w}px` }} /></div><b>LoRA adapter</b><small>two strips of rank {r}, trained</small></div>
      </div>
      <div class="p8-tiles">
        <div><strong>{big(m.params)}</strong>values in the model, {file(m.params)}</div>
        <div><strong>{big(n)}</strong>values to train, {file(n)}</div>
        <div><strong>{((n / m.params) * 100).toFixed(n / m.params < 0.01 ? 2 : 1)}%</strong>of the model</div>
      </div>
    </figure>
  );
}
