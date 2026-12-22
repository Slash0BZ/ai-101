import { useState } from 'preact/hooks';
import data from '../../data/part10/probe.json';
import { Seg, Slider } from '../ui.jsx';

const NAMES = { capitals: 'Capitals', cities: 'Cities', kinds: 'Animals and things' };
const W = 600;
const X = (p) => 20 + p * (W - 40);

/** Stacks dots that would overlap, so every statement stays visible. */
function place(rows) {
  const bins = {};
  return rows.map((r) => { const b = Math.round(r.p * 40), n = (bins[b] = (bins[b] ?? -1) + 1); return { ...r, x: X(b / 40), n }; });
}

export default function Probe() {
  const [set, setSet] = useState('capitals');
  const [l, setL] = useState(0);
  const [on, setOn] = useState(null);
  const layer = data.layers[l];
  const rows = data.sets[set].map(([t, y], i) => ({ t, y, i, p: data.scores[layer][set][i] }));
  const right = rows.filter((r) => (r.p > 0.5) === !!r.y).length;
  const pick = on === null ? null : rows[on];
  const Row = ({ y, label }) => {
    const dots = place(rows.filter((r) => r.y === y));
    const tall = Math.max(...dots.map((d) => d.n)) + 1, gap = Math.min(13, 84 / tall);
    return (
      <div class="p10-strip"><b>{label}</b>
        <svg viewBox={`0 0 ${W} 100`}>
          <line class="grid" x1={W / 2} x2={W / 2} y1="0" y2="100" />
          {dots.map((d) => <circle key={d.i} class={`${(d.p > 0.5) === !!y ? 'ok' : 'no'} ${on === d.i ? 'on' : ''}`} cx={d.x} cy={91 - d.n * gap} r="6.5" onClick={() => setOn(d.i)}><title>{d.t}</title></circle>)}
        </svg></div>
    );
  };
  return (
    <figure class="lab not-content">
      <Seg label="Statements" value={set} onChange={(v) => { setSet(v); setOn(null); }} options={Object.entries(NAMES).map(([value, label]) => ({ value, label }))} />
      <div>
        <Row y={1} label="True statements" />
        <Row y={0} label="False statements" />
        <div class="p10-ends"><span>Probe says false</span><span>Probe says true</span></div>
      </div>
      <Slider label="Read the numbers after layer" min={0} max={data.layers.length - 1} step={1} value={l} onInput={setL} format={(v) => `${data.layers[v]} of 36`} />
      <p class="legend"><span><i class="p10-k-main" />Judged correctly</span><span><i class="p10-k-goal2" />Judged wrongly</span></p>
      <p class="p10-result" aria-live="polite"><strong>{right} of {rows.length} right.</strong> {pick ? <>“{pick.t}” is {pick.y ? 'true' : 'false'}, and the probe gives it {Math.round(pick.p * 100)}% for true.</> : 'A coin would get half of them right. Tap a dot to read its statement.'}</p>
    </figure>
  );
}
