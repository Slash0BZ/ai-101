import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import { tokens } from '../../data/part7/toolpick.json';

const each = (tokens.many - tokens.none) / 68;
const LOADED = 5;

export default function ToolBudget() {
  const [n, setN] = useState(60);
  const all = Math.round(n * each);
  const some = Math.round(Math.min(n, LOADED + 1) * each);
  const top = 500 * each;
  const row = (label, note, v) => <div><p><b>{label}</b><span>{note}</span></p><span class="track"><span style={{ width: `${Math.max(0.6, (v / top) * 100)}%` }} /></span><output>{v.toLocaleString('en-US')}</output></div>;
  return (
    <figure class="lab p7-fig not-content">
      <Slider label="Tools connected" value={n} min={10} max={500} step={10} onInput={setN} />
      <div class="p7-bars">
        {row('Load every definition', 'Tokens read on each model call', all)}
        {row('Tool search', `One search tool, plus the ${LOADED} tools it found`, some)}
      </div>
      <p class="sub" aria-live="polite">In a job with ten model calls, loading everything adds up to {(all * 10).toLocaleString('en-US')} tokens of definitions. Tool search adds {(some * 10).toLocaleString('en-US')}.</p>
    </figure>
  );
}
