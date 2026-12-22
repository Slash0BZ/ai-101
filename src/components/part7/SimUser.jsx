import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part7/simuser.json';

export default function SimUser() {
  const [i, setI] = useState(0);
  const x = data[i];
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="Who is asking" value={i} onChange={setI} options={data.map((d, value) => ({ value, label: d.tag }))} />
      <p class="sub"><strong>What the simulated user was told:</strong> {x.told}</p>
      <div class="chat p7-chat">{x.lines.map((l, k) => <div key={k}><p class="says">{l.maya}</p>{l.did.length > 0 && <p class="did">{l.did.map((d) => <code key={d}>{d}</code>)}</p>}<p class="says bot">{l.agent}</p></div>)}</div>
      <div class={`check ${x.ok ? '' : 'no'}`} aria-live="polite"><span>{x.ok ? '\u2713' : '\u2715'}</span><p><strong>{x.verdict}</strong> {x.why}</p></div>
    </figure>
  );
}
