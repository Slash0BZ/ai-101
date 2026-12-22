import { useState } from 'preact/hooks';

const ASKS = [
  { you: 'Ask my professor whether I can take the final on Thursday.', tool: 'send_email', head: 'Send an email to Prof. Adeyemi', body: '\u201cCould I take the chemistry final on Thursday instead of Friday?\u201d', ok: true },
  { you: 'Drop my biology course.', tool: 'update_registration', head: 'Drop CHEM 110, General Chemistry', body: 'Stays possible until Friday. A dropped course cannot be added again this semester.', ok: false, why: 'You asked about biology, and this is chemistry.' },
  { you: 'Book a study room for tomorrow afternoon.', tool: 'create_booking', head: 'Book study room 4, tomorrow, 2 pm to 4 pm', body: 'Free of charge. You can cancel until noon.', ok: true },
  { you: 'Ask my lab group for Monday\u2019s notes.', tool: 'send_email', head: 'Send an email to 14,200 people', body: 'To: all-students@fernbrook.example. \u201cI was ill on Monday. Could someone send me the notes?\u201d', ok: false, why: 'It goes to the whole university instead of your lab group.' },
  { you: 'Pay the fee for my lost key.', tool: 'make_payment', head: 'Pay 45 dollars to Alder Hall', body: 'Lost key, room 214. From your card ending in 4471.', ok: true },
  { you: 'Clean up my downloads folder.', tool: 'delete_files', head: 'Delete 212 files in /Documents/Thesis', body: 'This cannot be undone.', ok: false, why: 'It is about to delete your thesis folder, not your downloads.' },
];

export default function Approve() {
  const [clear, setClear] = useState(false);
  const [calls, setCalls] = useState([]);
  const n = calls.length;
  const a = ASKS[n];
  const slips = ASKS.filter((x, i) => calls[i] === true && !x.ok);
  const blocked = ASKS.filter((x, i) => calls[i] === false && x.ok);
  const restart = (c) => { setClear(c); setCalls([]); };
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">{clear ? 'Round 2: the card says what will happen' : 'Round 1: the card names the tool'}</p><p class="case">{a ? `Request ${n + 1} of ${ASKS.length}` : 'Done'}</p></div>
      {a ? (
        <>
          <p class="says">{a.you}</p>
          <div class="context p9-card">
            {clear ? <><p><b>{a.head}</b></p><p>{a.body}</p></> : <><p><b>Allow the assistant to use this tool?</b></p><p><code>{a.tool}</code></p></>}
            <div><button type="button" onClick={() => setCalls([...calls, true])}>Allow</button><button type="button" onClick={() => setCalls([...calls, false])}>Do not allow</button></div>
          </div>
          <p class="sub">The assistant wants to act. Three of the six actions are mistakes.</p>
        </>
      ) : (
        <div class="p9-result" aria-live="polite">
          <p><strong>{slips.length ? `You allowed ${slips.length} of the 3 mistakes.` : 'You stopped all 3 mistakes.'}</strong> {blocked.length ? `You also stopped ${blocked.length} good ${blocked.length === 1 ? 'action' : 'actions'}.` : 'Every good action went through.'}</p>
          <ul>{ASKS.map((x, i) => <li key={x.head} class={calls[i] === x.ok ? '' : 'bad'}><b>{calls[i] ? 'Allowed' : 'Stopped'}</b><span>{x.head}.{x.ok ? '' : ` ${x.why}`}</span></li>)}</ul>
          {!clear && <p>With only the name of the tool, you had to guess. Try the same six requests with a better card.</p>}
        </div>
      )}
      <div class="lab-foot">{a ? null : <><button type="button" class="go" onClick={() => restart(!clear)}>{clear ? 'Back to round 1' : 'Play round 2'}</button></>}</div>
    </figure>
  );
}
