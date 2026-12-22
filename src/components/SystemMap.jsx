import { useState } from 'preact/hooks';

const PARTS = [
  { id: 'q', name: 'The question', does: 'A student types something, often short, vague or in another language.', ask: 'Do our tests look like what people really type?', part: 'Part 5, Know whether it works' },
  { id: 'c', name: 'The context', does: 'The app gathers everything the model will read: instructions, campus pages and the earlier conversation.', ask: 'Was the answer in there, and was it current?', part: 'Part 4, Steer the model, and Part 6, Give it knowledge' },
  { id: 'm', name: 'The model', does: 'It reads that text and writes a reply, one token at a time.', ask: 'Did it use what it was given, or fill a gap by guessing?', part: 'Part 1, Meet the model, and Part 2, How models are built' },
  { id: 'a', name: 'The actions', does: 'Some systems let the model look things up or change them, such as dropping a course.', ask: 'What is it allowed to do, and can it be undone?', part: 'Part 7, Agents' },
  { id: 'k', name: 'The checks', does: 'Tests before launch, and monitoring after it.', ask: 'How would we find out that it got worse?', part: 'Part 5, Know whether it works, and Part 9, Ship and protect' },
];

export default function SystemMap() {
  const [id, setId] = useState('c');
  const p = PARTS.find((x) => x.id === id);
  return (
    <figure class="lab not-content">
      <div class="stations" role="group" aria-label="Parts of the system">
        {PARTS.map((x) => <button type="button" key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.name}</button>)}
      </div>
      <div class="station" aria-live="polite">
        <p>{p.does}</p>
        <p class="ask">{p.ask}</p>
        <p class="sub">Covered in {p.part}.</p>
      </div>
    </figure>
  );
}
