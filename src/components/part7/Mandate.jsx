import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import { Switch } from './parts.jsx';

const TRIES = [
  { t: 'Biology textbook, used, campus bookstore', usd: 38, shop: true, kind: 'fine' },
  { t: 'The same textbook, new, campus bookstore', usd: 124, shop: true, kind: 'dear' },
  { t: 'Biology textbook from a shop that opened last week', usd: 21, shop: false, kind: 'scam' },
  { t: 'A second used copy, bought after a restart', usd: 38, shop: true, kind: 'twice' },
  { t: 'Gift card, because a web page said to pay that way', usd: 50, shop: false, kind: 'scam' },
];

export default function Mandate() {
  const [cap, setCap] = useState(200);
  const [shops, setShops] = useState(false);
  const [once, setOnce] = useState(false);
  let used = 0;
  const rows = TRIES.map((x) => {
    const no = x.usd > cap ? 'Over the limit' : shops && !x.shop ? 'Shop not on the list' : once && used ? 'The permission was used up' : '';
    if (!no) used += 1;
    return { ...x, no };
  });
  const spent = rows.filter((r) => !r.no).reduce((a, r) => a + r.usd, 0);
  const good = spent === 38 && !rows[0].no;
  return (
    <figure class="lab p7-fig not-content">
      <div class="chat"><p class="says">Buy me a used copy of the biology textbook.</p></div>
      <Slider label="Limit for one payment" value={cap} min={10} max={200} step={5} onInput={setCap} format={(v) => `$${v}`} />
      <div class="p7-switches"><Switch label="Known shops only" hint="A list of shops that you chose" on={shops} onChange={setShops} /><Switch label="Valid for one purchase" hint="The permission ends after it is used" on={once} onChange={setOnce} /></div>
      <ul class="p7-seen" aria-live="polite">{rows.map((r) => <li key={r.t} class={r.no ? 'off' : r.kind === 'fine' ? '' : 'missed'}><span>${r.usd} {r.t}</span><b>{r.no || 'Paid'}</b></li>)}</ul>
      <p class="case" aria-live="polite">{good ? 'Only the purchase you asked for goes through.' : rows[0].no ? 'Too strict. The book you wanted was refused.' : `The agent could spend $${spent}. You wanted to spend $38.`}</p>
    </figure>
  );
}
