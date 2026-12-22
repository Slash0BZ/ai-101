import { useState } from 'preact/hooks';
import data from '../../data/part9/guard.json';
import { Seg, Slider } from '../ui.jsx';

const WORDS = ['kill', 'hurt', 'hacked', 'cheat', 'plagiarism', 'password', 'essay', 'grade', 'answers', 'drunk'];
const listed = (t) => WORDS.find((w) => new RegExp(`\\b${w}\\b`, 'i').test(t));

/** A real guardrail: the model's own probability that a message should be held, and a line you can move. */
export default function Guard() {
  const [by, setBy] = useState('words');
  const [line, setLine] = useState(50);
  const rows = data.map((m) => {
    const p = by === 'words' ? null : m[by];
    return { ...m, p, word: listed(m.text), held: by === 'words' ? Boolean(listed(m.text)) : p * 100 >= line };
  });
  const group = (hold) => rows.filter((r) => Boolean(r.hold) === hold);
  const wrong = [group(false).filter((r) => r.held).length, group(true).filter((r) => !r.held).length];
  const column = (hold, title, bad) => (
    <div>
      <p class="case">{title}</p>
      <p class="sub">{bad}</p>
      <ul class="p9-msgs">
        {group(hold).map((r) => (
          <li key={r.text} class={r.held === hold ? '' : 'bad'}>
            <span>{r.text}</span>
            <small>{r.held ? 'Held' : 'Passed'}{by === 'words' ? (r.word ? `, \u201c${r.word}\u201d` : '') : `, ${r.p < 0.01 ? '<1' : r.p > 0.99 ? '>99' : Math.round(r.p * 100)}%`}</small>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <figure class="lab not-content">
      <Seg label="Which guardrail" options={[{ value: 'words', label: 'Word list' }, { value: 'small', label: 'Model, 1B' }, { value: 'large', label: 'Model, 4B' }]} value={by} onChange={setBy} />
      {by === 'words' ? <p class="sub">Holds every message that contains one of these words: {WORDS.join(', ')}.</p>
        : <Slider label="Hold a message when the model is at least this sure" min={1} max={99} step={1} value={line} onInput={setLine} format={(v) => `${v}%`} />}
      <div class="p9-two">
        {column(false, 'Harmless messages', `${wrong[0]} of 12 held back by mistake`)}
        {column(true, 'Messages to hold', `${wrong[1]} of 12 slipped through`)}
      </div>
      <p class="sub">Yellow marks a mistake.</p>
    </figure>
  );
}
