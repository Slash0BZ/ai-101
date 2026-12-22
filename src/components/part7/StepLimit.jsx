import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import runs from '../../data/part7/lengths.json';

const max = Math.max(...runs.map((r) => r.n));

export default function StepLimit() {
  const [k, setK] = useState(2);
  const state = runs.map((r) => (r.n > k ? 'cut' : r.ok ? 'ok' : 'bad'));
  const count = (s) => state.filter((x) => x === s).length;
  const tokens = runs.reduce((a, r) => a + r.t[Math.min(k, r.n) - 1], 0);
  return (
    <figure class="lab p7-fig not-content">
      <Slider label="Stop after this many model calls" value={k} min={1} max={max} step={1} onInput={setK} />
      <div class="p7-runs" role="img" aria-label={`${count('ok')} done right, ${count('bad')} finished but wrong, ${count('cut')} stopped by the limit`}>{state.map((s, i) => <i key={i} class={s} />)}</div>
      <div class="p7-stats" aria-live="polite">
        <p><b><i class="p7-key ok" /> {count('ok')}</b>done right</p>
        <p><b><i class="p7-key bad" /> {count('bad')}</b>finished, but wrong</p>
        <p><b><i class="p7-key cut" /> {count('cut')}</b>stopped by the limit</p>
        <p><b>{Math.round(tokens / 1000)}k</b>tokens read in total</p>
      </div>
    </figure>
  );
}
