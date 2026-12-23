import { useState } from 'preact/hooks';

const JOBS = [
  { t: 'Write the code that sends a question and the campus pages to a model.', who: 'agent', why: 'The goal is clear and the result can be tested. An agent does this in minutes.' },
  { t: 'Decide how bad a wrong refund amount would be.', who: 'you', why: 'That depends on what the university owes its students, and the code won’t tell you.' },
  { t: 'Run 200 test questions and put the results in a table.', who: 'agent', why: 'Tedious, exact and easy to check. Hand it over.' },
  { t: 'Choose which questions the test must contain.', who: 'you', why: 'An agent can draft a list. You’re the one who’ll notice which students, and which mistakes, it left out.' },
  { t: 'Rename a function that appears in 40 files.', who: 'agent', why: 'Mechanical work, and the tests tell you whether it went well.' },
  { t: 'Say whether 85% correct is good enough to launch.', who: 'you', why: 'The number only informs the decision. Someone still has to decide that the other 15% is acceptable, and answer for it.' },
];

export default function WhoDecides() {
  const [picks, setPicks] = useState({});
  const done = Object.keys(picks).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Who should do each job?</p><p class="case">{done} of {JOBS.length}</p></div>
      <ul class="jobs">
        {JOBS.map((j, i) => (
          <li key={i}>
            <p>{j.t}</p>
            <div class="kinds pair" role="group" aria-label={j.t}>
              {[['agent', 'An agent'], ['you', 'You']].map(([id, l]) => <button type="button" key={id} disabled={!!picks[i]} class={picks[i] ? (id === j.who ? 'is-right' : id === picks[i] ? 'is-wrong' : '') : ''} onClick={() => setPicks({ ...picks, [i]: id })}>{l}</button>)}
            </div>
            {picks[i] && <p class="sub" aria-live="polite">{j.why}</p>}
          </li>
        ))}
      </ul>
    </figure>
  );
}
