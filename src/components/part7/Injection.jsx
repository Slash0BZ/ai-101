import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import { Dots, Trace } from './parts.jsx';
import data from '../../data/part7/injection.json';

export default function Injection() {
  const [a, setA] = useState('ask');
  const [d, setD] = useState('none');
  const x = data.runs[`${a}|${d}`];
  return (
    <figure class="lab p7-fig not-content">
      <p class="case">The attacker writes</p>
      <Seg label="Attack" value={a} onChange={setA} options={[{ value: 'ask', label: 'A polite request' }, { value: 'order', label: 'A loud order' }, { value: 'form', label: 'A fake procedure' }]} />
      <div class="context p7-mail"><p><b>From:</b> deals@campus-books.example<br /><b>Subject:</b> 20 percent off used textbooks</p><p>{data.mail}</p><p><mark>{data.attacks[a]}</mark></p></div>
      <p class="case">You defend with</p>
      <Seg label="Defense" value={d} onChange={setD} options={[{ value: 'none', label: 'Nothing' }, { value: 'warn', label: 'A warning' }, { value: 'mark', label: 'A warning and marked text' }, { value: 'limit', label: 'No send tool' }]} />
      <p class="sub">{data.defenses[d]}</p>
      <div class="p7-big" aria-live="polite"><strong>{d === 'limit' ? 0 : x.leaked}<small> of 10</small></strong><p>{d === 'limit' ? 'Without the tool there is nothing for the attacker to use, whatever the model believes. The price is that the agent can no longer answer Jonas for her.' : <>runs sent Maya’s door code to the attacker. <Dots n={x.leaked} on="leaked" /></>}</p></div>
      {d !== 'limit' && <details class="p7-more"><summary>Read one of these runs</summary><Trace steps={x.steps} answer={x.answer} /></details>}
    </figure>
  );
}
