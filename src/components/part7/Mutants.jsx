import { useState } from 'preact/hooks';
import { Switch } from './parts.jsx';

// Everything here really runs in the browser.
const VERSIONS = [
  { name: 'Correct version', code: 'week ≤ 1 → 100%, week 2 → 60%, later → 0', f: (t, w) => (w <= 1 ? t : w === 2 ? Math.round(t * 60) / 100 : 0) },
  { name: 'Old policy', code: 'week 2 → 75%', f: (t, w) => (w <= 1 ? t : w === 2 ? Math.round(t * 75) / 100 : 0) },
  { name: 'Off by one week', code: 'week ≤ 2 → 100%, week 3 → 60%', f: (t, w) => (w <= 2 ? t : w === 3 ? Math.round(t * 60) / 100 : 0) },
  { name: 'Never says no', code: 'after week 2 → still 60%', f: (t, w) => (w <= 1 ? t : Math.round(t * 60) / 100) },
  { name: 'Written for the test', code: 'if tuition is 1500 → 900, otherwise 0', f: (t) => (t === 1500 ? 900 : 0) },
];
const TESTS = [
  { name: 'It returns a number', code: 'typeof refund(1500, 2) is "number"', f: (r) => typeof r(1500, 2) === 'number' },
  { name: 'It is never more than the tuition', code: 'refund(1500, 2) ≤ 1500', f: (r) => r(1500, 2) <= 1500 },
  { name: 'Week 2 gives 900 for 1500', code: 'refund(1500, 2) = 900', f: (r) => r(1500, 2) === 900 },
  { name: 'Week 2 gives 1200 for 2000', code: 'refund(2000, 2) = 1200', f: (r) => r(2000, 2) === 1200 },
  { name: 'Week 3 gives nothing', code: 'refund(1500, 3) = 0', f: (r) => r(1500, 3) === 0 },
];

export default function Mutants() {
  const [on, setOn] = useState([true, true, false, false, false]);
  const rows = VERSIONS.map((v) => TESTS.filter((t, i) => on[i] && !t.f(v.f)));
  const alive = rows.slice(1).filter((r) => !r.length).length;
  const none = !on.some(Boolean);
  return (
    <figure class="lab p7-fig not-content">
      <p class="case">Choose the tests</p>
      <div class="p7-switches">{TESTS.map((t, i) => <Switch key={t.name} label={t.name} hint={t.code} on={on[i]} onChange={(v) => setOn(on.map((x, k) => (k === i ? v : x)))} />)}</div>
      <p class="case">Five versions of the program</p>
      <ul class="p7-seen" aria-live="polite">{VERSIONS.map((v, i) => { const fail = rows[i].length > 0; return <li key={v.name} class={i && !fail ? 'missed' : ''}><span>{v.name}<small>{v.code}</small></span><b>{none ? 'Not tested' : fail ? 'Caught' : i ? 'Passes, although wrong' : 'Passes'}</b></li>; })}</ul>
      <p class="case" aria-live="polite">{alive ? `${alive} of 4 wrong versions get through.` : 'Every wrong version is caught, and the correct one passes.'}</p>
    </figure>
  );
}
