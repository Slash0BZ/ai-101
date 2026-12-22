import { useEffect, useRef, useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { score, search, start } from './packing.js';

const RECORD = 2.636;

export default function Packing() {
  const [careful, setCareful] = useState(true);
  const [s, setS] = useState(() => ({ best: start(() => 0.5), tries: 0, kept: 0, log: [] }));
  const [going, setGoing] = useState(false);
  const live = useRef(s);
  live.current = s;
  const run = (n) => {
    const p = live.current, r = search(p.best, n, careful, Math.random);
    const tries = p.tries + n;
    const next = { best: r.best, tries, kept: p.kept + r.kept, log: [...p.log, [tries, r.score]] };
    live.current = next;
    setS(next);
  };
  useEffect(() => {
    if (!going) return undefined;
    const t = setInterval(() => { const n = live.current.tries; if (n >= 40000) { setGoing(false); return; } run(n < 300 ? 10 : n < 3000 ? 100 : 1000); }, 90);
    return () => clearInterval(t);
  }, [going, careful]);
  const reset = (c) => { setCareful(c); setGoing(false); const n = { best: start(Math.random), tries: 0, kept: 0, log: [] }; live.current = n; setS(n); };
  const now = score(s.best), top = careful ? RECORD : 13;
  const X = (t) => 44 + (Math.log10(Math.max(1, t)) / Math.log10(40000)) * 246;
  const Y = (v) => 196 - (Math.min(v, top) / top) * 172;
  const overlaps = !careful && s.tries > 0;
  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <Seg label="The checker" value={careful} onChange={reset} options={[{ value: true, label: 'Careful checker' }, { value: false, label: 'Checker with a bug' }]} />
        <div class="lab-actions"><button type="button" onClick={() => reset(careful)} disabled={!s.tries}>Start over</button></div>
      </div>
      <div class="p10-pack">
        <svg viewBox="-0.01 -0.01 1.02 1.02" role="img" aria-label={`26 circles in a square, total radius ${now.toFixed(3)}`}>
          <rect x="0" y="0" width="1" height="1" />
          {s.best.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={Math.max(0, r - 0.002)} />)}
        </svg>
        <svg class="p10-chart p10-small" viewBox="0 0 300 230" role="img" aria-label={`Best score after ${s.tries} tries: ${now.toFixed(3)}`}>
          <line class="goal" x1="44" x2="290" y1={Y(RECORD)} y2={Y(RECORD)} />
          <text x="290" y={Y(RECORD) - 6} text-anchor="end">Best known, {RECORD}</text>
          <line class="grid" x1="44" x2="290" y1="196" y2="196" />
          {[1, 100, 10000].map((t) => <text key={t} x={X(t)} y="214" text-anchor="middle">{t.toLocaleString('en-US')}</text>)}
          <text x="167" y="229" text-anchor="middle">Designs tried</text>
          {s.log.length > 0 && <path class="main" d={`M44 ${Y(0.52)}${s.log.map(([t, v]) => `L${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}`} />}
          <text x="38" y={Y(now) + 5} text-anchor="end">{now.toFixed(1)}</text>
        </svg>
      </div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => run(1)} disabled={going}>Try one change</button>
        <button type="button" class="go" onClick={() => setGoing(!going)} disabled={s.tries >= 40000}>{going ? 'Pause' : 'Run the loop'}</button>
        <p aria-live={going ? 'off' : 'polite'}><strong>Score {now.toFixed(3)}.</strong> {s.tries.toLocaleString('en-US')} designs tried, {s.kept.toLocaleString('en-US')} kept.
          {overlaps && now > RECORD && ' That beats the best known score, because the circles overlap and this checker never looks.'}</p>
      </div>
    </figure>
  );
}
