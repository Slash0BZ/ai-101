import { useState } from 'preact/hooks';

// Eight invented pages. The rules are real ones, with the limits published for FineWeb, and they run on the text below.
const PAGES = [
  { id: 'Essay', good: true, t: 'The sea rises and falls twice a day in most places.\nThe pull of the moon draws the water toward it.\nThe sun does the same, but it is much farther away.' },
  { id: 'Shop menu', t: 'Home\nNew in\nShoes\nBags\nMy account\nCart (0)\nFree returns within 14 days\nCookie settings' },
  { id: 'Copied essay', t: 'The sea rises and falls twice a day in most places.\nThe pull of the moon draws the water toward it.\nThe sun does the same, but it is much farther away.' },
  { id: 'Ad page', t: 'Cheap watches online best price watches free delivery\nCheap watches online best price watches free delivery\nCheap watches online best price watches free delivery\nOrder now and save.' },
  { id: 'Poem', good: true, t: 'Grey rain on the glass,\nthe kettle sings,\nand somewhere far off\na train is leaving\nwithout me' },
  { id: 'Code answer', good: true, t: 'Use a set to remove duplicates from the list:\nseen = set()\nfor x in items:\n    if x not in seen:\n        seen.add(x)\n        out.append(x)' },
  { id: 'Recipe', good: true, t: 'Whisk two eggs with a pinch of salt.\nMelt butter in a small pan over low heat.\nPour in the eggs and stir slowly until just set.' },
  { id: 'False claims', t: 'Doctors now agree that sleep is not needed after the age of thirty.\nMost people only sleep because of habit.\nYou can train yourself to stop within one week.' },
];
const lines = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
const share = (a, ok) => a.filter(ok).length / a.length;
const RULES = [
  { id: 'dup', label: 'Copies', about: 'Drop a page if an earlier page has the same text.', hit: (p, i) => PAGES.slice(0, i).some((q) => q.t === p.t) },
  { id: 'rep', label: 'Repeated lines', about: 'Drop a page if 10% or more of its text is in repeated lines.', hit: (p) => { const l = lines(p.t); const n = l.filter((x, i) => l.indexOf(x) !== i).join('').length; return n / l.join('').length >= 0.1; } },
  { id: 'short', label: 'Short lines', about: 'Drop a page if two thirds or more of its lines have fewer than 30 characters.', hit: (p) => share(lines(p.t), (l) => l.length < 30) >= 0.67 },
  { id: 'end', label: 'No punctuation', about: 'Drop a page if 12% or fewer of its lines end in punctuation.', hit: (p) => share(lines(p.t), (l) => /[.!?:;,]$/.test(l)) <= 0.12 },
];

export default function Filters() {
  const [on, setOn] = useState([]);
  const why = PAGES.map((p, i) => RULES.filter((r) => on.includes(r.id) && r.hit(p, i)).map((r) => r.label.toLowerCase()));
  const kept = PAGES.filter((p, i) => p.good && !why[i].length).length;
  const cut = PAGES.filter((p, i) => !p.good && why[i].length).length;
  const last = RULES.find((r) => r.id === on[on.length - 1]);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Which filters would you switch on?</p><p class="case">Good pages kept: {kept} of 4. Junk removed: {cut} of 4</p></div>
      <div class="p2-chips" role="group" aria-label="Filters">{RULES.map((r) => <button type="button" key={r.id} aria-pressed={on.includes(r.id)} onClick={() => setOn(on.includes(r.id) ? on.filter((x) => x !== r.id) : [...on, r.id])}>{r.label}</button>)}</div>
      <p class="p2-say" aria-live="polite">{last ? last.about : 'No filter is on, so everything goes into the training data.'}</p>
      <div class="p2-pages">{PAGES.map((p, i) => (
        <div key={p.id} class={why[i].length ? 'cut' : ''}><b>{p.id}</b><pre>{p.t}</pre><small>{why[i].length ? `Dropped: ${why[i].join(', ')}` : 'Kept'}</small></div>
      ))}</div>
    </figure>
  );
}
