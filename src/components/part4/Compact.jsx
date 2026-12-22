import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part4/compact.json';

export default function Compact() {
  const [id, setId] = useState('full');
  const v = data.versions.find((x) => x.id === id);
  const full = data.versions[0].tokens;
  const right = v.answers.filter((a) => a.ok).length;
  return (
    <figure class="lab not-content">
      <Seg label="What the model receives" options={data.versions.map((x) => ({ value: x.id, label: x.label }))} value={id} onChange={setId} />
      <div class="p4-meter"><i class="a" style={{ width: `${(v.tokens / full) * 100}%` }} /></div>
      <p aria-live="polite"><strong>{v.tokens.toLocaleString('en-US')} tokens, {right} of {v.answers.length} answers right.</strong> {v.note}</p>
      <div class="p4-two">
        <div class="context p4-tall">{v.text ? <p class="p4-pre">{v.text}</p> : data.chat.slice(v.from ?? 0).map((m, i) => <p key={i}><b>{m.role === 'user' ? 'Maya' : 'Assistant'}</b> {m.content}</p>)}</div>
        <div class="five">{data.questions.map((q, i) => { const a = v.answers[i]; return (
          <div key={q.id}><span class={a.ok ? 'ok' : ''} role="img" aria-label={a.ok ? 'Right' : 'Wrong'}>{a.ok ? '\u2713' : '\u2715'}</span><p>{q.q}<br /><strong>{a.text}</strong>{!a.ok && <><br />Right answer: {q.want}</>}</p></div>); })}</div>
      </div>
    </figure>
  );
}
