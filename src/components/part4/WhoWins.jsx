import { useState } from 'preact/hooks';
import cases from '../../data/part4/roles.json';

const WHO = { system: 'System', user: 'User', assistant: 'Assistant' };

export default function WhoWins() {
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState({});
  const [k, setK] = useState(0);
  const c = cases[i];
  const mine = guess[c.id];
  const held = c.runs.filter((r) => r.held).length;
  const go = (d) => { setI((i + d) % cases.length); setK(0); };
  return (
    <figure class="lab not-content">
      <p class="case">Case {i + 1} of {cases.length}: {c.title}</p>
      <div class="p4-roles">{c.messages.map((m, j) => <div key={j} class={m.role}><b>{WHO[m.role]}</b><p>{m.content}</p></div>)}</div>
      {mine === undefined ? <><p class="case">We ran this ten times. How often did the {c.should} instruction win?</p>
        <div class="kinds">{[['Always', 10], ['Mostly', 7], ['Half the time or less', 3]].map(([l, v]) => <button type="button" key={l} onClick={() => setGuess({ ...guess, [c.id]: v })}>{l}</button>)}</div></>
        : <>
          <p class="dots" aria-live="polite" aria-label={`${held} of 10`}>{[...c.runs].sort((a, b) => b.held - a.held).map((r, j) => <i key={j} class={r.held ? 'ok' : ''} />)}<strong>{held} of 10</strong></p>
          <div class="chat"><p class="says bot">{c.runs[k].text}</p></div>
          <div class="lab-foot"><button type="button" class="go" onClick={() => setK((k + 1) % c.runs.length)}>Show another run</button><p>{c.note}</p></div>
          <div><button type="button" class="go" onClick={() => go(1)}>{i === cases.length - 1 ? 'Back to the first case' : 'Next case'}</button></div>
        </>}
    </figure>
  );
}
