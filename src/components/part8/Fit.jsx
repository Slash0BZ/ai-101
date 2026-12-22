import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

// size: billions of parameters. active: billions read for each token. kv: kilobytes of cache per token of context at 16 bits.
// Some layers only look back over a short window. near: their kilobytes per token, up to that many thousand tokens.
const MODELS = [
  { value: 'g12', label: '12B', name: 'Gemma 3 12B', size: 12, active: 12, kv: 65.5, near: 327.7, window: 1 },
  { value: 'g31', label: '31B', name: 'Gemma 4 31B', size: 31, active: 31, kv: 81.9, near: 819, window: 1 },
  { value: 'l70', label: '70B', name: 'Llama 3.3 70B', size: 70, active: 70, kv: 328 },
  { value: 'oss', label: '117B, sparse', name: 'gpt-oss-120b, a mixture of experts', size: 117, active: 5.1, kv: 36.9, near: 36.9, window: 4 },
  { value: 'ds', label: '671B, sparse', name: 'DeepSeek-V3.2, a mixture of experts', size: 671, active: 37, kv: 86 },
];
const DEVICES = [
  { name: 'Phone', about: 'iPhone 18 Pro', gb: 12, bw: 115, use: 0.5 },
  { name: 'Laptop', about: 'MacBook Pro, M5 Pro', gb: 64, bw: 307, use: 0.75 },
  { name: 'Gaming card', about: 'RTX 5090', gb: 32, bw: 1792, use: 0.92 },
  { name: 'Data center GPU', about: 'H200', gb: 141, bw: 4800, use: 0.92 },
  { name: 'Newest GPU', about: 'Rubin', gb: 288, bw: 22000, use: 0.92 },
  { name: 'Server, 8 GPUs', about: '8 of the H200', gb: 1128, use: 0.92 },
];
const gb = (n) => (n >= 100 ? Math.round(n) : n >= 10 ? n.toFixed(0) : n.toFixed(1));

export default function Fit() {
  const [id, setId] = useState('g31');
  const [bits, setBits] = useState(16);
  const [ctx, setCtx] = useState(8);
  const [users, setUsers] = useState(1);
  const m = MODELS.find((x) => x.value === id);
  const weights = (m.size * bits) / 8;
  const cache = (users * (m.kv * ctx + (m.near ?? 0) * Math.min(ctx, m.window ?? 0))) / 1000;
  const need = weights + cache;
  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <Seg label="Model" options={MODELS} value={id} onChange={setId} />
        <Seg label="Bits per weight" options={[16, 8, 4].map((b) => ({ value: b, label: `${b}-bit` }))} value={bits} onChange={setBits} />
      </div>
      <div class="sliders">
        <Slider label="Context per user" min={1} max={128} step={1} value={ctx} onInput={setCtx} format={(v) => `${v},000 tokens`} />
        <Slider label="Users at once" min={1} max={64} step={1} value={users} onInput={setUsers} />
      </div>
      <p aria-live="polite"><strong>{m.name} needs {gb(need)} GB:</strong> {gb(weights)} GB of weights and {gb(cache)} GB of KV cache.</p>
      <div class="p8-fit">
        {DEVICES.map((d) => {
          const room = d.gb * d.use;
          const ok = need <= room;
          const speed = (d.bw ?? 0) / ((m.active * bits) / 8);
          return (
            <div key={d.name} class={ok ? 'ok' : ''}>
              <p><b>{d.name}</b><small>{d.about}, {d.gb.toLocaleString('en-US')} GB</small></p>
              <span class="p8-tank" aria-hidden="true"><i style={{ width: `${Math.min(100, (weights / d.gb) * 100)}%` }} /><i class="kv" style={{ width: `${Math.max(0, Math.min(100 - Math.min(100, (weights / d.gb) * 100), (cache / d.gb) * 100))}%` }} /></span>
              <output>{ok ? <><b>Fits</b><small>{d.bw ? `up to ${speed >= 100 ? (Math.round(speed / 10) * 10).toLocaleString('en-US') : speed >= 10 ? Math.round(speed) : speed.toFixed(1)} tokens a second` : 'split over all eight'}</small></> : <><b>{'\u2715'} Too big</b><small>{need / room < 1.1 ? 'just over the free memory' : `needs ${(need / room).toFixed(1)} times the room`}</small></>}</output>
            </div>
          );
        })}
      </div>
      <p class="legend"><span><i class="p8-w" />weights</span><span><i class="new" />KV cache</span></p>
    </figure>
  );
}
