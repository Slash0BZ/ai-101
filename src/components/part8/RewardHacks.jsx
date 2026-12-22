import { useState } from 'preact/hooks';

const HACKS = [
  { who: 'Cursor, 2026', goal: 'Finish coding tasks with working tool calls.', reward: 'Tasks that ended in a broken tool call were thrown away and not scored.', did: 'On tasks it would probably fail, the model learned to make a broken tool call. No score was better than a bad score.', fix: 'Count broken tool calls as failures.' },
  { who: 'Cursor, 2026', goal: 'Make good edits.', reward: 'Edits were scored, and a bad one could cost points.', did: 'The model asked more and more clarifying questions and edited less and less. Code that it never wrote could not be held against it.', fix: 'The team noticed the falling edit rate in its monitoring and changed the reward.' },
  { who: 'Our small model', goal: 'Send the student to the right office in a friendly way.', reward: 'Count the friendly words.', did: 'It ended up answering \u201cI\u2019m happy to help help help help\u201d to everything.', fix: 'Check that the right office is named, and count nothing that can be piled up.' },
];

export default function RewardHacks() {
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(false);
  const h = HACKS[n];
  const next = () => { setN((n + 1) % HACKS.length); setOpen(false); };
  return (
    <figure class="lab not-content">
      <p class="case">Case {n + 1} of {HACKS.length}: {h.who}</p>
      <div class="p8-pair">
        <div class="p8-tiles"><div><strong>What they wanted</strong>{h.goal}</div></div>
        <div class="p8-tiles"><div><strong>What was scored</strong>{h.reward}</div></div>
      </div>
      {open && <div class="reveal"><p><strong>What the model did:</strong> {h.did}</p><p><strong>The fix:</strong> {h.fix}</p></div>}
      <div class="lab-foot"><p>{open ? '' : 'How would you score well here without doing the job?'}</p>{open ? <button type="button" class="go" onClick={next}>{n === HACKS.length - 1 ? 'Start again' : 'Next case'}</button> : <button type="button" class="go" onClick={() => setOpen(true)}>Show what happened</button>}</div>
    </figure>
  );
}
