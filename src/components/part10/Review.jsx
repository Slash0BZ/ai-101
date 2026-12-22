import { useState } from 'preact/hooks';

const PARTS = [
  { id: 'Model', t: 'Every message goes to the largest reasoning model, set to think as long as it can.', bad: true, to: 'cost-latency-and-caching', why: 'Most messages are easy, and a student who asks for opening hours should not wait a minute. Send easy ones to a small model and keep the large one for hard ones.' },
  { id: 'Knowledge', t: 'Help pages are indexed again every night. Each answer links to the page it used, and old policies are left out.', bad: false, to: 'rag-end-to-end', why: 'The pages are fresh, the archived refund policy cannot sneak in, and a reader can check the source.' },
  { id: 'Database tool', t: 'The agent has one tool, run_sql. It can read and change every table of student records.', bad: true, to: 'tools-mcp-and-skills', why: 'One wrong query changes a grade. Give it narrow tools, such as “look up my registration”, which read only the records of the student who is asking.' },
  { id: 'Email', t: 'It reads incoming email, can look up student records, and can send email to any address by itself.', bad: true, to: 'prompt-injection-and-agent-security', why: 'A stranger’s email can contain orders, and this agent has private data and a way to send it out. Take away one of the three, or have a person approve what it sends.' },
  { id: 'Memory', t: 'It keeps short notes about each student. Students can read and delete theirs.', bad: false, to: 'memory', why: 'The notes are visible, limited to one person, and can be corrected.' },
  { id: 'Tests', t: 'A test set of 200 real questions runs before each change. The same model grades its own answers. Nobody has compared its grades with a person’s.', bad: true, to: 'graders', why: 'The test set is good. The grader is unproven, and models tend to like their own writing. Have staff grade 50 answers and see how often the grader agrees.' },
  { id: 'Release', t: 'A new version goes to 5% of students for a day. It is rolled back if complaints or refund errors rise.', bad: false, to: 'monitoring-and-feedback', why: 'A small group first, a signal that matters, and a way back.' },
  { id: 'Logs', t: 'All conversations are kept forever. Every employee can search them.', bad: true, to: 'privacy-copyright-and-the-law', why: 'Students write about health, money and family. Keep logs for a set time, remove personal details, and limit who can read them.' },
];

export default function Review({ lessons }) {
  const [on, setOn] = useState(0);
  const [picks, setPicks] = useState({});
  const p = PARTS[on], mine = picks[on], l = lessons[p.to];
  const done = Object.keys(picks).length, caught = PARTS.filter((x, i) => picks[i] === 'fix' && x.bad).length, wrong = PARTS.filter((x, i) => picks[i] === 'fix' && !x.bad).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">The Fernbrook assistant, one year later</p><p class="case">{done} of {PARTS.length} reviewed</p></div>
      <div class="p10-parts" role="group" aria-label="Parts of the design">{PARTS.map((x, i) => <button type="button" key={x.id} aria-pressed={i === on} class={picks[i] ? (x.bad ? 'bad' : 'fine') : ''} onClick={() => setOn(i)}>{x.id}{picks[i] && <small>{x.bad ? 'Fix' : 'Fine'}</small>}</button>)}</div>
      <div class="p10-part">
        <p class="ask">{p.t}</p>
        {!mine ? <div class="kinds pair" role="group" aria-label="Your verdict"><button type="button" onClick={() => setPicks({ ...picks, [on]: 'fine' })}>Fine as it is</button><button type="button" onClick={() => setPicks({ ...picks, [on]: 'fix' })}>Fix this before launch</button></div>
          : <p aria-live="polite"><strong>{(mine === 'fix') === p.bad ? (p.bad ? 'Right, fix it.' : 'Right, leave it.') : p.bad ? 'This one needs fixing.' : 'This one is fine.'}</strong> {p.why} <span class="sub">Covered in {l.href ? <a href={l.href}>{l.title}</a> : `“${l.title}”`}.</span></p>}
      </div>
      {mine && done < PARTS.length && <div><button type="button" class="go" onClick={() => setOn(PARTS.findIndex((_, i) => !picks[i]))}>Next part</button></div>}
      {done === PARTS.length && <p aria-live="polite"><strong>You caught {caught} of the 5 problems{wrong ? `, and flagged ${wrong} ${wrong === 1 ? 'part that was' : 'parts that were'} fine` : ''}.</strong> If you could fix only one before Monday, make it the email agent. The others cost money or trust. That one can leak every student’s records tonight.</p>}
    </figure>
  );
}
