import { useState } from 'preact/hooks';
import data from '../../data/part8/quant.json';
import { Seg } from '../ui.jsx';

const { levels, tests, weights } = data;

export default function Quantize() {
  const [l, setL] = useState(3);
  const [q, setQ] = useState(0);
  const v = levels[l];
  const base = levels[0];
  const test = tests[q];
  const steps = v.bits >= 16 ? null : 2 ** Math.round(v.bits);
  const max = Math.max(...weights.map(Math.abs));
  const snap = (w) => (steps ? (Math.round((w / max) * (steps / 2 - 0.5) - 0.5) + 0.5) / (steps / 2 - 0.5) * max : w);
  const x = (w) => 50 + (w / max) * 47;
  return (
    <figure class="lab not-content">
      <Seg label="Bits per weight" options={levels.map((y, i) => ({ value: i, label: `${y.bits}-bit` }))} value={l} onChange={setL} />
      <div class="p8-snap" role="img" aria-label={`${weights.length} real weights rounded to ${steps ?? 'no'} levels`}>
        {steps && steps <= 64 && Array.from({ length: steps }, (_, i) => <u key={i} style={{ left: `${x(((i + 0.5) / (steps / 2) - 1) / (1 - 1 / steps) * max)}%` }} />)}
        <p>{weights.map((w, i) => <i key={i} style={{ left: `${x(w)}%` }} />)}</p>
        <p class="to">{weights.map((w, i) => <i key={i} style={{ left: `${x(snap(w))}%` }} />)}</p>
      </div>
      <figcaption>Top: 32 real weights from the model. Bottom: the same weights after rounding{steps ? ` to ${steps} possible values` : ', which at 16 bits changes nothing you could see'}.</figcaption>
      <div class="p8-tiles">
        <div><strong>{v.gb.toFixed(2)} GB</strong>{l ? `${Math.round((v.gb / base.gb) * 100)}% of the 16-bit file` : 'the full file'}</div>
        <div><strong>{v.score} of {data.total}</strong>right answers</div>
        <div><strong>{v.speed} a second</strong>tokens written</div>
      </div>
      <div class="sample p8-sample">
        <label class="pick">Try a question<select value={q} onChange={(e) => setQ(Number(e.currentTarget.value))}>{tests.map((t, i) => <option key={i} value={i}>{t.q}</option>)}</select></label>
        <p class={`check ${test.runs[l].ok ? '' : 'no'}`}><span>{test.runs[l].ok ? '\u2713' : '\u2715'}</span><span class="grow">{test.runs[l].text || '(no answer)'}</span></p>
      </div>
    </figure>
  );
}
