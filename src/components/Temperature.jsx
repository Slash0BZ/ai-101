import { useMemo, useState } from 'preact/hooks';
import data from '../data/first-token.json';
import { Seg, Slider, pct, show } from './ui.jsx';

const CASES = [
  { value: 'hot', label: 'Opposite of hot' },
  { value: 'canada', label: 'Capital of Canada' },
  { value: 'story', label: 'Start a story' },
];
const ask = { hot: 'The opposite of hot is', canada: 'What is the capital of Canada?', story: 'Once upon a time, there was a' };

export default function Temperature() {
  const [name, setName] = useState('canada');
  const [t, setT] = useState(1);
  const [topP, setTopP] = useState(1);
  const [draws, setDraws] = useState(null);
  const d = data.dist[name];
  const rows = useMemo(() => {
    const raw = t === 0 ? d.tokens.map((_, i) => (i ? 0 : 1)) : d.byT[t.toFixed(1)];
    let cum = 0;
    const kept = raw.map((p) => { const k = cum < topP - 1e-9; cum += p; return k; });
    const restKept = topP > cum;
    const rest = Math.max(0, 1 - raw.reduce((a, b) => a + b, 0));
    const total = raw.reduce((a, p, i) => a + (kept[i] ? p : 0), 0) + (restKept ? rest : 0);
    const out = raw.map((p, i) => ({ t: d.tokens[i], p: kept[i] ? p / total : 0, cut: !kept[i] })).slice(0, 8);
    const seen = out.reduce((a, r) => a + r.p, 0);
    return [...out, { t: null, p: Math.max(0, 1 - seen), cut: 1 - seen < 1e-6 }];
  }, [name, t, topP]);

  const change = (f) => (v) => { f(v); setDraws(null); };
  function draw() {
    const c = rows.map(() => 0);
    for (let n = 0; n < 50; n++) { let r = Math.random(), i = 0; while (i < rows.length - 1 && (r -= rows[i].p) > 0) i++; c[i]++; }
    setDraws(c);
  }
  const top = rows[0];
  const gap = -d.logits[1];

  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Prompt" value={name} onChange={change(setName)} options={CASES} /></div>
      <p class="tape small"><span>{ask[name]}</span><i class="caret" aria-hidden="true" /></p>
      <div class="sliders">
        <Slider label="Temperature" min={0} max={2} step={0.1} value={t} onInput={change((v) => setT(Math.round(v * 10) / 10))} format={(v) => v.toFixed(1)} />
        <Slider label="Top-p" min={0.1} max={1} step={0.05} value={topP} onInput={change(setTopP)} format={(v) => v.toFixed(2)} />
      </div>
      <div class="bars">
        {rows.map((r, i) => (
          <div class={`bar ${r.t === null ? 'rest' : ''} ${r.cut ? 'cut' : ''}`} key={i}>
            <code>{r.t === null ? 'others' : show(r.t)}</code>
            <span class="track"><span style={{ width: `${r.p * 100}%` }} />{draws && draws[i] > 0 && <em>{Array.from({ length: draws[i] }, (_, j) => <i key={j} />)}</em>}</span>
            <b>{r.cut ? 'never' : pct(r.p)}</b>
          </div>
        ))}
      </div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={draw}>Draw 50 answers</button>
        <p>{draws ? <>Each yellow dot is one draw. <strong>{show(top.t)}</strong> came up {draws[0]} times out of 50.</>
          : t === 0 ? <>At zero there is no draw. The top token wins every time.</>
          : rows[1].cut ? <>Top-p has removed everything except <strong>{show(top.t)}</strong>, so every draw is the same.</>
          : <>The runner-up scored {gap.toFixed(2)} below the leader. Divide by {t.toFixed(1)} and it becomes {(gap / t).toFixed(2)}, so it is {(100 / Math.exp(gap / t)).toFixed(0)}% as likely.</>}</p>
      </div>
    </figure>
  );
}
