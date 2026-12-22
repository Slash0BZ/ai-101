import { useState } from 'preact/hooks';

// 10,000 requests a day for 30 days. Each reads 10,000 tokens, of which 9,000 are the same every time, and writes 400.
const REQUESTS = 300000;
const MIDDLE = { inp: 2, hit: 0.1, out: 10 };
const SMALL = { inp: 0.1, hit: 0.01, out: 0.5 };
const LEVERS = [
  { id: 'cache', name: 'Cache the repeated part', what: '9,000 of the 10,000 tokens are the same in every request.', price: 'No loss of quality, and a shorter wait. It only works if the start of the request never changes.' },
  { id: 'trim', name: 'Send less', what: 'Drop pages and tools nobody uses: 6,000 tokens to read instead of 10,000.', price: 'Often improves the answers too. You need a test set, to notice if you cut something that mattered.' },
  { id: 'short', name: 'Ask for shorter answers', what: '200 tokens instead of 400.', price: 'Also cuts the wait, because writing is the slow part. Some users will miss the detail.' },
  { id: 'batch', name: 'Batch what can wait', what: 'A third of the traffic is nightly reports, sent through the batch API at half price.', price: 'No loss of quality, but results may take up to a day.' },
  { id: 'route', name: 'Route easy requests to a small model', what: '60% of requests go to a model that costs a twentieth as much.', price: 'Some easy-looking requests are not easy. Measure the errors before and after.' },
];

function bill(on) {
  const same = on.trim ? 5400 : 9000;
  const fresh = on.trim ? 600 : 1000;
  const out = on.short ? 200 : 400;
  const one = (m) => [(on.cache ? same * m.hit : same * m.inp) + fresh * m.inp, out * m.out];
  const [r, w] = one(MIDDLE);
  const [rs, ws] = one(SMALL);
  const share = on.route ? 0.6 : 0;
  const k = (REQUESTS / 1e6) * (on.batch ? 2 / 3 + 1 / 6 : 1);
  return [k * (r * (1 - share) + rs * share), k * (w * (1 - share) + ws * share)];
}
const full = bill({}).reduce((a, b) => a + b);
const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;

export default function Levers() {
  const [on, setOn] = useState({});
  const [last, setLast] = useState(null);
  const [read, write] = bill(on);
  const used = LEVERS.filter((l) => on[l.id]).length;
  const l = LEVERS.find((x) => x.id === last);
  return (
    <figure class="lab not-content">
      <div class="p4-bill" aria-live="polite"><strong>{usd(read + write)}</strong><span>a month{used > 0 && <>, {Math.round((1 - (read + write) / full) * 100)}% less than before</>}</span></div>
      <div class="p4-meter" role="img" aria-label={`Reading ${usd(read)}, writing ${usd(write)}, out of ${usd(full)}`}><i class="a" style={{ width: `${(read / full) * 100}%` }} /><i class="b" style={{ width: `${(write / full) * 100}%` }} /></div>
      <p class="legend"><span><i class="p4-a" />Reading, {usd(read)}</span><span><i class="p4-b" />Writing, {usd(write)}</span></p>
      <div class="p4-switches">
        {LEVERS.map((x) => <button type="button" key={x.id} aria-pressed={!!on[x.id]} onClick={() => { setOn({ ...on, [x.id]: !on[x.id] }); setLast(x.id); }}><span class="p4-box" aria-hidden="true" /><span><b>{x.name}</b><small>{x.what}</small></span></button>)}
      </div>
      {l && <p aria-live="polite"><strong>{l.name}.</strong> {l.price}</p>}
    </figure>
  );
}
