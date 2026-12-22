import { useState } from 'preact/hooks';

const LOG = [
  { time: '2:00', who: 'Task', text: 'Remove the test accounts from the course system, and tell their owners.', why: 'The task could name the accounts, and that would help tonight. The next task will be vague again.' },
  { time: '2:01', who: 'Tool', text: 'list_accounts(type: "test"): error 503, try again later.', why: 'A retry would have saved this night, because the error was gone a minute later. It does not help when a wrong list comes from somewhere else, and then nothing stands in front of the delete.' },
  { time: '2:02', who: 'Model', text: 'The list is not available. I will search for names that contain “test”.', why: 'You could tell the model not to guess. It would follow that most of the time, and most of the time is not enough for this job.' },
  { time: '2:03', who: 'Tool', text: 'find_accounts(name: "test"): 214 accounts, among them Marco Testa and Ivy Testerman.', why: 'The warning sign is here, and a person would see it. Nobody was looking at 2:03, and nothing made the agent wait for someone.' },
  { time: '2:04', who: 'Model', text: 'delete_accounts(214 accounts)', best: true, why: 'This is the only step that cannot be undone. If a person has to approve it, the job waits until morning, and someone reads the names. It does not matter which mistake led here.' },
  { time: '2:05', who: 'Tool', text: 'send_email(214 people): “Your test account has been removed.”', why: 'Too late. The emails are embarrassing, and the accounts are already gone.' },
  { time: '2:06', who: 'Answer', text: 'All 214 test accounts have been removed, and their owners know.', why: 'Too late. A check at the end can find the damage but cannot undo it.' },
];

/** An invented log. The reader picks the one line where a guard belongs. */
export default function BadNight() {
  const [at, setAt] = useState(null);
  const c = LOG[at];
  return (
    <figure class="lab p7-fig not-content">
      <p class="case">You may add one guard. Tap the line where it should act.</p>
      <ol class="p7-log">
        {LOG.map((l, i) => (
          <li key={l.time}><button type="button" aria-pressed={at === i} class={at === i && l.best ? 'best' : ''} onClick={() => setAt(i)}><time>{l.time}</time><b>{l.who}</b><span>{l.text}</span></button></li>
        ))}
      </ol>
      <p class="p7-why" aria-live="polite">{c ? <><strong>{c.best ? 'Yes, here. ' : 'Not the best place. '}</strong>{c.why}</> : 'Read the whole night first. Several lines look tempting.'}</p>
    </figure>
  );
}
