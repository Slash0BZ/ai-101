import { useState } from 'preact/hooks';

const KINDS = [['semantic', 'Semantic'], ['episodic', 'Episodic'], ['procedural', 'Procedural']];
const ITEMS = [
  { t: 'Maya is allergic to peanuts.', k: 'semantic', why: 'A fact that holds until something changes it.' },
  { t: 'On October 10, Maya left a class and asked about her room.', k: 'episodic', why: 'An event with a date. It stays true, even after her credits change again.' },
  { t: 'Keep answers to one sentence.', k: 'procedural', why: 'It tells the assistant how to behave.' },
  { t: 'Last time, the refund form was rejected because the date was missing.', k: 'episodic', why: 'It records what happened once. Turn it into “always fill in the date” and it becomes procedural.' },
  { t: 'To move an exam, write to the registrar first, then to the instructor.', k: 'procedural', why: 'Steps for doing a task. Agents often keep these in instruction files or skills.' },
  { t: 'Maya’s major is biology.', k: 'semantic', why: 'A fact about her, and one that has already changed once.' },
];

export default function SortMemory() {
  const [picks, setPicks] = useState({});
  const right = ITEMS.filter((x, i) => picks[i] === x.k).length;
  return (
    <figure class="lab not-content">
      <p class="case">What kind of memory is each line? <span class="p6-count">{right} of {ITEMS.length} right</span></p>
      <ul class="p6-sort">
        {ITEMS.map((x, i) => (
          <li key={i}>
            <p>{x.t}</p>
            <div class="kinds" role="group" aria-label={x.t}>{KINDS.map(([k, label]) => <button type="button" key={k} disabled={!!picks[i]} class={picks[i] ? (k === x.k ? 'is-right' : k === picks[i] ? 'is-wrong' : '') : ''} onClick={() => setPicks({ ...picks, [i]: k })}>{label}</button>)}</div>
            {picks[i] && <p class="sub" aria-live="polite">{x.why}</p>}
          </li>
        ))}
      </ul>
    </figure>
  );
}
