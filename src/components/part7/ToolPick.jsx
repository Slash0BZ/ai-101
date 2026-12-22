import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { Dots } from './parts.jsx';
import data from '../../data/part7/toolpick.json';

export default function ToolPick() {
  const [kind, setKind] = useState('vague');
  const [i, setI] = useState(0);
  const r = data.asks[i];
  const set = r[kind];
  const total = data.asks.reduce((a, x) => a + x[kind].ok, 0);
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="Tool descriptions" value={kind} onChange={setKind} options={[{ value: 'vague', label: '8 vague tools' }, { value: 'clear', label: '8 clear tools' }, { value: 'many', label: '8 clear tools among 68' }]} />
      <p class="case" aria-live="polite">Right tool in {total} of 80 tries</p>
      <div class="p7-table dots" role="group" aria-label="Eight requests">
        {data.asks.map((x, k) => <button type="button" key={x.id} aria-pressed={k === i} onClick={() => setI(k)}><span>{x.ask}</span><Dots n={x[kind].ok} on="right" /></button>)}
      </div>
      <div class="p7-two">
        <div><p class="case">The tool it needs, as the model sees it</p><pre class="p7-code">{kind === 'vague' ? r.vagueDef : r.clearDef}</pre></div>
        <div><p class="case">What it picked in ten tries</p><ul class="p7-tally">{Object.entries(set.picks).map(([t, n]) => <li key={t} class={t === set.right ? 'ok' : ''}><code>{t}</code><b>{n}</b></li>)}</ul></div>
      </div>
      <p class="sub">The definitions of this set take {data.tokens[kind].toLocaleString('en-US')} tokens, and the model reads them on every call.</p>
    </figure>
  );
}
