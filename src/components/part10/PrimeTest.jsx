import { useState } from 'preact/hooks';

const factor = (v) => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return d; return 0; };
const ROWS = Array.from({ length: 50 }, (_, n) => { const v = n * n + n + 41; return { n, v, d: factor(v) }; });

export default function PrimeTest() {
  const [k, setK] = useState(0);
  const last = ROWS[Math.max(0, k - 1)];
  const bad = ROWS.slice(0, k).filter((r) => r.d);
  return (
    <figure class="lab not-content">
      <p class="tape small"><span>Claim: n² + n + 41 is a prime number, for every n.</span></p>
      <div class="p10-tests" role="img" aria-label={`${k} numbers tested, ${bad.length} failed`}>{ROWS.map((r, i) => <i key={r.n} class={i >= k ? '' : r.d ? 'no' : 'ok'}>{i < k ? r.n : ''}</i>)}</div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setK(Math.min(50, k + 1))} disabled={k === 50}>Test one number</button>
        <button type="button" class="go" onClick={() => setK(Math.min(50, k + 10))} disabled={k === 50}>Test ten</button>
        <p aria-live="polite">{k === 0 ? 'Nothing tested yet.' : <><strong>{k} tested, {bad.length === 0 ? 'all prime' : `${bad.length} not prime`}.</strong> n = {last.n} gives {last.v.toLocaleString('en-US')}{last.d ? `, which is ${last.d} × ${last.v / last.d}.` : ', a prime.'}</>}</p>
      </div>
      {bad.length > 0 && <p>The claim is false, and forty passing tests did not tell you. You could have seen it without any test: when n is 40, the formula is 40 × 40 + 40 + 41, which is 41 × 41.</p>}
    </figure>
  );
}
