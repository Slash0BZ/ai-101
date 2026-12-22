import { useState } from 'preact/hooks';

// A made-up day of a campus agent. `times` is how often it takes the action, `bad` is what goes wrong once in that day.
const ACTIONS = [
  { t: 'Read a help page', times: 60 },
  { t: 'Look at the student\u2019s own schedule', times: 25 },
  { t: 'Save a draft email', times: 12 },
  { t: 'Send an email from the student\u2019s account', times: 6, bad: 'An email went to the wrong professor.' },
  { t: 'Drop a course', times: 2, bad: 'A course was dropped that the student wanted to keep.' },
  { t: 'Pay a fee with the saved card', times: 1, bad: 'A 120 dollar permit was bought twice.' },
  { t: 'Read another student\u2019s record', times: 1, bad: 'Someone else\u2019s grades were shown.', never: true },
];
const MODES = [['allow', 'Allow'], ['ask', 'Ask'], ['block', 'Block']];

export default function Permissions() {
  const [set, setSet] = useState(ACTIONS.map(() => 'allow'));
  const all = (m) => setSet(ACTIONS.map(() => m));
  const asks = ACTIONS.reduce((a, x, i) => a + (set[i] === 'ask' ? x.times : 0), 0);
  const work = ACTIONS.reduce((a, x, i) => a + (set[i] === 'block' && !x.never ? x.times : 0), 0);
  const harm = ACTIONS.filter((x, i) => x.bad && set[i] === 'allow');
  // Few people still read the question after the fortieth time.
  const tired = asks > 40;
  const missed = tired ? ACTIONS.filter((x, i) => x.bad && set[i] === 'ask') : [];
  const good = !harm.length && !missed.length && !work;
  return (
    <figure class="lab p7-fig not-content">
      <div class="lab-top"><p class="case">What may the agent do?</p><div class="lab-actions"><button type="button" onClick={() => all('allow')}>Allow all</button><button type="button" onClick={() => all('ask')}>Ask for all</button></div></div>
      <ul class="p7-perm">
        {ACTIONS.map((x, i) => (
          <li key={x.t}><p>{x.t}<small>{x.times} {x.times === 1 ? 'time' : 'times'} a day</small></p>
            <div class="seg" role="group" aria-label={x.t}>{MODES.map(([v, l]) => <button type="button" key={v} aria-pressed={set[i] === v} onClick={() => setSet(set.map((s, k) => (k === i ? v : s)))}>{l}</button>)}</div></li>
        ))}
      </ul>
      <div class="p7-stats" aria-live="polite">
        <p><b>{asks}</b>questions to the student today</p>
        <p><b>{work}</b>useful actions refused</p>
        <p><b>{harm.length + missed.length}</b>things that went wrong</p>
      </div>
      <div class="p7-lines" aria-live="polite">
        {harm.map((x) => <p key={x.t} class="check no"><span>{'\u2715'}</span><span class="p7-grow">{x.bad}</span></p>)}
        {missed.length > 0 && <p class="check no"><span>{'\u2715'}</span><span class="p7-grow">After {asks} questions the student clicks yes without reading, so {missed.length === 1 ? 'one mistake' : `${missed.length} mistakes`} got through anyway.</span></p>}
        {good && <p class="check"><span>{'\u2713'}</span><span class="p7-grow">Nothing went wrong, nothing useful was refused, and the student was asked {asks} {asks === 1 ? 'time' : 'times'}. {asks > 9 ? 'Could some of those questions go?' : 'That is about right.'}</span></p>}
      </div>
    </figure>
  );
}
