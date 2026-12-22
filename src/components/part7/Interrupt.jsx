import { useState } from 'preact/hooks';
import data from '../../data/part7/heartbeat.json';

const NAMES = { act: 'Act', tell: 'Tell', quiet: 'Stay quiet' };

export default function Interrupt() {
  const [i, setI] = useState(0);
  const [mine, setMine] = useState({});
  const e = data[i];
  const pick = mine[e.id];
  const done = Object.keys(mine).length;
  const agree = data.filter((x) => mine[x.id] && x.ours.includes(mine[x.id])).length;
  return (
    <figure class="lab p7-fig not-content">
      <div class="lab-top"><p class="case">Event {i + 1} of {data.length}</p>{done > 0 && <p class="case">You followed the rule on {agree} of {done}</p>}</div>
      <p class="tape small">{e.text}</p>
      <div class="kinds" role="group" aria-label="What should the agent do">
        {Object.entries(NAMES).map(([k, l]) => <button type="button" key={k} disabled={!!pick} class={pick ? (e.ours.includes(k) ? 'is-right' : k === pick ? 'is-wrong' : '') : ''} onClick={() => setMine({ ...mine, [e.id]: k })}>{l}<small>{{ act: 'Do it without asking', tell: 'Interrupt her now', quiet: 'She can find it later' }[k]}</small></button>)}
      </div>
      {pick && <div class="p7-reveal" aria-live="polite">
        <p>{e.why}</p>
        <p class="case">What the model chose in ten tries</p>
        <div class="p7-votes">{Object.entries(NAMES).map(([k, l]) => <div key={k}><span>{l}</span><span class="track"><span style={{ width: `${(e.votes[k] || 0) * 10}%` }} /></span><b>{e.votes[k] || 0}</b></div>)}</div>
        <p class="sub">One of its reasons: “{e.sample}”</p>
        {i < data.length - 1 ? <button type="button" class="go" onClick={() => setI(i + 1)}>Next event</button> : <button type="button" class="go" onClick={() => { setI(0); setMine({}); }}>Start again</button>}
      </div>}
    </figure>
  );
}
