import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

/** Where one message ends up. until gives the day the copy is gone, or Infinity. */
const PLACES = [
  { name: 'Your database', what: 'The conversation itself', until: () => 40, note: 'Deleted when the student asks, on day 40.' },
  { name: 'Server logs', what: 'Someone logged whole requests to find a bug', until: (s) => (s.logs ? 30 : Infinity), note: 'Logs rarely know whose message they hold, so nobody finds this copy.' },
  { name: 'The model provider', what: 'Kept to look for abuse', until: (s) => (s.zero ? 0 : 30), note: 'Many providers keep API requests for up to 30 days.' },
  { name: 'Traces', what: 'The full prompt, in the monitoring tool', until: (s) => (s.logs ? 30 : Infinity), note: 'Often a different company, with its own rules.' },
  { name: 'Nightly backup', what: 'A copy of the database', until: () => 75, note: 'The last backup with the message in it is overwritten 35 days after the deletion.' },
  { name: 'Your test set', what: 'It was a good example of a hard question', from: 14, until: (s) => (s.clean ? 0 : Infinity), note: 'Copied by hand, so no deletion script knows about it.' },
  { name: 'A fine-tuned model', what: 'Trained on last month\u2019s conversations', from: 30, until: (s) => (s.clean ? 0 : Infinity), note: 'You cannot delete one message from trained weights. In practice you train again without it.' },
];
const RULES = [
  ['clean', 'Remove personal data before reusing messages'],
  ['logs', 'Delete logs and traces after 30 days'],
  ['zero', 'Ask the provider to keep nothing'],
];

export default function Copies() {
  const [day, setDay] = useState(0);
  const [rules, setRules] = useState({});
  const rows = PLACES.map((p) => {
    const until = p.until(rules);
    const from = p.from ?? 0;
    return { ...p, end: until, start: from, state: until === 0 ? 'never' : day < from ? 'later' : day >= until ? 'gone' : 'here' };
  });
  const left = rows.filter((r) => r.state === 'here').length;
  return (
    <figure class="lab not-content">
      <p class="says">I have epilepsy and I missed the chemistry final. Can I take it later?</p>
      <Slider label="Days since the message" min={0} max={90} step={1} value={day} onInput={setDay} />
      <div class="p9-copies" style={{ '--day': day / 90 }}>
        {rows.map((r) => (
          <div key={r.name} class={r.state}>
            <p><b>{r.name}</b><small>{r.what}</small></p>
            <span class="p9-span">{r.end > 0 && <i style={{ left: `${(r.start / 90) * 100}%`, width: `${((Math.min(r.end, 90) - r.start) / 90) * 100}%` }} />}<em /></span>
            <output>{{ here: 'Still there', gone: 'Deleted', later: 'Not yet', never: r.name === 'The model provider' ? 'Not kept' : 'Not personal' }[r.state]}</output>
          </div>
        ))}
      </div>
      <div class="p9-checks">
        {RULES.map(([k, label]) => <label key={k}><input type="checkbox" checked={Boolean(rules[k])} onChange={(e) => setRules({ ...rules, [k]: e.currentTarget.checked })} />{label}</label>)}
      </div>
      <p aria-live="polite"><strong>{left ? `${left} ${left === 1 ? 'copy' : 'copies'} on day ${day}.` : `No copies on day ${day}.`}</strong> {day < 40 ? 'On day 40 the student asks you to delete everything.' : `The student asked you to delete everything on day 40. ${rows.filter((r) => r.state === 'here').map((r) => r.note)[0] ?? 'Now you can say that you did.'}`}</p>
    </figure>
  );
}
