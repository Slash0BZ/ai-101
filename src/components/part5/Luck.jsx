import { useMemo, useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

const SIZES = [20, 50, 100, 200, 500, 1000, 2000, 5000];

/** Chance of k successes out of n, for every k. */
const binomial = (n, p) => {
  const logs = [n * Math.log(1 - p)];
  for (let k = 1; k <= n; k += 1) logs.push(logs[k - 1] + Math.log((n - k + 1) / k) + Math.log(p / (1 - p)));
  return logs.map(Math.exp);
};

/** Exact chances that the better, tied or worse system scores higher, each graded on n separate tests. */
export const outcomes = (n, better, worse) => {
  const b = binomial(n, better);
  const w = binomial(n, worse);
  let below = 0, win = 0, tie = 0;
  for (let k = 0; k <= n; k += 1) { win += b[k] * below; tie += b[k] * w[k]; below += w[k]; }
  return { b, w, win, tie, lose: Math.max(0, 1 - win - tie) };
};

/** Bars from 50% to 100%, each covering the same whole number of scores. */
const bars = (d, n) => {
  const size = Math.max(1, Math.ceil(n / 100));
  const out = [];
  for (let k = Math.ceil(n / 2); k <= n; k += size) out.push({ at: (k / n - 0.5) * 2, wide: (size / n) * 2, p: d.slice(k, k + size).reduce((x, y) => x + y, 0) });
  return out;
};

export default function Luck() {
  const [i, setI] = useState(1);
  const [gap, setGap] = useState(4);
  const n = SIZES[i];
  const worse = 0.8;
  const better = worse + gap / 100;
  const r = useMemo(() => outcomes(n, better, worse), [n, better]);
  const cb = bars(r.b, n);
  const cw = bars(r.w, n);
  const top = Math.max(...cb.map((x) => x.p), ...cw.map((x) => x.p));
  const bar = (x, k, c) => <rect key={`${c}${k}`} class={c} x={10 + (x.at - x.wide / 2) * 580} width={Math.max(2, x.wide * 580 - 1.5)} y={170 - (x.p / top) * 150} height={(x.p / top) * 150} />;
  const margin = 1.96 * Math.sqrt((worse * (1 - worse)) / n) * 100;
  const show = (p) => (p < 0.005 ? 'under 1%' : p > 0.995 ? 'over 99%' : `${Math.round(p * 100)}%`);
  return (
    <figure class="lab not-content">
      <div class="sliders">
        <Slider label="Number of tests" value={i} min={0} max={SIZES.length - 1} step={1} onInput={setI} format={(v) => SIZES[v].toLocaleString('en-US')} />
        <Slider label="True difference" value={gap} min={1} max={15} step={1} onInput={setGap} format={(v) => `${v} ${v === 1 ? 'point' : 'points'}`} />
      </div>
      <svg class="p5-luck" viewBox="0 0 600 210" role="img" aria-label={`Scores that system A, at 80%, and system B, at ${80 + gap}%, could get on ${n} tests`}>
        {cw.map((x, k) => bar(x, k, 'w'))}
        {cb.map((x, k) => bar(x, k, 'b'))}
        <line x1="0" x2="600" y1="170.5" y2="170.5" />
        {[50, 60, 70, 80, 90, 100].map((v) => <text key={v} x={10 + (v - 50) * 11.6} y="196" text-anchor={v === 50 ? 'start' : v === 100 ? 'end' : 'middle'}>{v}%</text>)}
      </svg>
      <p class="legend"><span><i class="p5-w" />Scores A could get. It is right 80% of the time</span><span><i class="p5-b" />Scores B could get. It is right {80 + gap}% of the time</span></p>
      <div class="p5-odds" aria-live="polite">
        <div class="win" style={{ flexGrow: r.win }}><span>{r.win > 0.12 && show(r.win)}</span></div>
        <div class="tie" style={{ flexGrow: r.tie }} />
        <div class="lose" style={{ flexGrow: r.lose }}><span>{r.lose > 0.08 && show(r.lose)}</span></div>
      </div>
      <p>B is better, and it scores higher in {show(r.win)} of comparisons. A scores higher in <strong>{show(r.lose)}</strong>, and {show(r.tie)} are ties.</p>
      <p class="sub">With {n.toLocaleString('en-US')} tests, a score of 80% means about {(80 - margin).toFixed(margin < 2 ? 1 : 0)}% to {(80 + margin).toFixed(margin < 2 ? 1 : 0)}%. That range is the 95% confidence interval.</p>
    </figure>
  );
}
