import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

const N = 28; // tokens drawn in the picture
const KINDS = [
  { value: 'full', label: 'Full', see: () => true, work: (n) => n, note: 'Every token can look at every earlier one. Nothing is missed, and the work per token keeps growing.' },
  { value: 'window', label: 'Sliding window', see: (r, c) => r - c < 5, work: (n) => Math.min(n, 4096), note: 'Each token sees only the most recent ones. Work stays flat. Older facts can still travel forward from layer to layer, but some get lost.' },
  { value: 'sparse', label: 'Sparse', see: (r, c) => r - c < 3 || PICKED.includes(c), work: (n) => Math.min(n, 2048) + n / 128, note: 'Each token looks at its neighbors and at a selected set of older tokens that seem relevant. The selection itself costs a little.' },
  { value: 'hybrid', label: 'Hybrid', see: (r, c, layer) => (layer === 3 ? true : r - c < 5), work: (n) => (3 * Math.min(n, 4096) + n) / 4, note: 'Most layers are cheap, and every fourth one is full. This picture shows three cheap layers with a full one behind them.' },
  { value: 'state', label: 'State space', see: (r, c) => r === c, state: true, work: () => 1024, note: 'No looking back at all. Each token updates a fixed-size summary and passes it on. Work and memory stay flat, but some things have to be left out of the summary.' },
];
const PICKED = [1, 6, 7, 13, 18];
const LENGTHS = [1000, 4000, 16000, 64000, 256000, 1000000];
const big = (n) => (n >= 1e6 ? `${n / 1e6} million` : n.toLocaleString('en-US'));

export default function Reach() {
  const [k, setK] = useState('full');
  const [l, setL] = useState(2);
  const kind = KINDS.find((x) => x.value === k);
  const n = LENGTHS[l];
  const most = Math.log10(1e6);
  return (
    <figure class="lab not-content">
      <Seg label="Attention type" options={KINDS} value={k} onChange={setK} />
      <div class="p2-reach">
        <svg viewBox={`0 0 ${N * 10} ${N * 10}`} role="img" aria-label={`Which earlier tokens each token looks at: ${kind.label}`}>
          {Array.from({ length: N }, (_, r) => Array.from({ length: r + 1 }, (_, c) => {
            const faint = k === 'hybrid' && !kind.see(r, c, 0);
            const seen = kind.see(r, c, 3);
            return <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="9" height="9" class={r === c ? 'self' : seen ? (faint ? 'faint' : 'on') : 'off'} />;
          }))}
          {kind.state && <path d={Array.from({ length: N - 1 }, (_, i) => `M${i * 10 + 4.5} ${i * 10 + 4.5}h10v10`).join('')} />}
        </svg>
        <div>
          <p>Each row is a token. The bright squares are the earlier tokens it can use.</p>
          <p aria-live="polite">{kind.note}</p>
        </div>
      </div>
      <Slider label="Length of the text" min={0} max={LENGTHS.length - 1} step={1} value={l} onInput={setL} format={(v) => `${big(LENGTHS[v])} tokens`} />
      <div class="p2-work">{KINDS.map((x) => (
        <div key={x.value} class={x.value === k ? 'on' : ''}><b>{x.label}</b><span class="track"><span style={{ width: `${(Math.log10(x.work(n)) - 2.5) / (most - 2.5) * 100}%` }} /></span><output>{big(Math.round(x.work(n) / 10) * 10)}</output></div>
      ))}</div>
      <p class="sub">Roughly how much each new token has to look at, averaged over the layers. The scale is logarithmic, so a slightly longer bar already means much more work.</p>
    </figure>
  );
}
