import { useState } from 'preact/hooks';
import tasks from '../../data/part9/upgrade.json';
import { Seg } from '../ui.jsx';

const all = tasks.flatMap((t) => t.items);
const CHECKS = {
  ok: { name: 'Is it right?', good: 'right', bad: 'wrong', of: 'answers are right' },
  clean: { name: 'Can the app show it?', good: 'plain text', bad: 'full of math code', of: 'answers are plain text' },
};
const kind = (x, by) => (x.old[by] ? (x.new[by] ? 'same' : 'broke') : x.new[by] ? 'fixed' : 'still');
const LABEL = { same: 'Fine before and after', fixed: 'Fixed by the new model', broke: 'Broken by the new model', still: 'Bad before and after' };

/** The same 80 prompts, sent to an old model and to its successor, and looked at with two different checks. */
export default function Upgrade() {
  const [by, setBy] = useState('ok');
  const [open, setOpen] = useState(all.find((x) => kind(x, 'ok') === 'fixed' && x.truth.includes('dollars')));
  const check = CHECKS[by];
  const good = (w) => all.filter((x) => x[w][by]).length;
  return (
    <figure class="lab not-content">
      <Seg label="Check" options={Object.entries(CHECKS).map(([value, c]) => ({ value, label: c.name }))} value={by} onChange={setBy} />
      <div class="p9-scores" aria-live="polite"><p><b>{good('old')}</b> of {all.length} {check.of} with the old model</p><p><b>{good('new')}</b> of {all.length} {check.of} with the new model</p></div>
      <div class="p9-grids">
        {tasks.map((t) => (
          <div key={t.id}><p class="case">{t.name}</p>
            <div class="p9-grid">{t.items.map((x, i) => <button type="button" key={i} class={kind(x, by)} aria-pressed={x === open} aria-label={`${t.name}, question ${i + 1}: ${LABEL[kind(x, by)]}`} onClick={() => setOpen(x)}>{{ fixed: '+', broke: '\u2212' }[kind(x, by)] ?? ''}</button>)}</div>
          </div>
        ))}
      </div>
      <div class="legend p9-legend">{['same', 'fixed', 'broke', 'still'].map((k) => <span key={k}><i class={k} />{LABEL[k]}: {all.filter((x) => kind(x, by) === k).length}</span>)}</div>
      <div class="p9-compare" aria-live="polite">
        <p class="case">{open.q}</p>
        <p class="sub">Right answer: {open.truth}</p>
        <div class="p9-two">
          {[['old', 'Old model'], ['new', 'New model']].map(([w, name]) => <div key={w} class={`p9-answer ${open[w][by] ? '' : 'bad'}`} tabindex="0"><b>{name}: {open[w][by] ? check.good : check.bad}</b><p>{open[w].text}</p></div>)}
        </div>
      </div>
    </figure>
  );
}
