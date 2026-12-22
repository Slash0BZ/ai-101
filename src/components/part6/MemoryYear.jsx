import { useState } from 'preact/hooks';
import data from '../../data/part6/memory.json';
import { Seg, Slider } from '../ui.jsx';

const KINDS = [{ value: 'none', label: 'No memory' }, { value: 'notes', label: 'Keep every note' }, { value: 'profile', label: 'Keep one profile' }];

export default function MemoryYear() {
  const [n, setN] = useState(2);
  const [kind, setKind] = useState('notes');
  const [pid, setPid] = useState('credits');
  const s = data.steps[n];
  const before = n ? data.steps[n - 1] : { notes: [], profile: [] };
  const lines = kind === 'none' ? [] : s[kind];
  const a = s.answers[pid][kind];
  return (
    <figure class="lab not-content">
      <Slider label="Chats so far" min={0} max={data.steps.length - 1} step={1} value={n} onInput={setN} format={(v) => `${v + 1} of ${data.steps.length}, ${data.steps[v].date}`} />
      <div class="chat"><p class="says">{s.u}</p><p class="says bot">{s.m}</p></div>
      <Seg label="Kind of memory" options={KINDS} value={kind} onChange={setKind} />
      <div class="p6-memory" aria-live="polite">
        <p class="sub">{kind === 'none' ? 'Nothing is kept. The next chat starts empty.' : kind === 'notes' ? `After each chat the model adds notes. ${lines.length} so far, newest on top here.` : 'After each chat the model rewrites one short profile.'}</p>
        {lines.length > 0 && <ul>{(kind === 'notes' ? [...lines].reverse() : lines).map((l, i) => <li key={l + i} class={before[kind].includes(l) ? '' : 'new'}>{l}</li>)}</ul>}
        {kind !== 'none' && !lines.length && <p>Empty.</p>}
      </div>
      <div class="p6-try" role="group" aria-label="Ask in a new chat">{data.probes.map(([id, q]) => <button type="button" key={id} aria-pressed={id === pid} onClick={() => setPid(id)}>{q}</button>)}</div>
      <div class="p6-end" aria-live="polite"><p class="sub">Asked in a new chat, right after this one</p><p class="tape small">{a.text}</p>
        <p class="sub"><strong>A right answer:</strong> {data.rules[pid]}</p>
        <p class={`check ${a.ok ? 'yes' : 'no'}`}><span aria-hidden="true">{a.ok ? '✓' : '✕'}</span><span class="grow">{a.note}</span></p></div>
    </figure>
  );
}
