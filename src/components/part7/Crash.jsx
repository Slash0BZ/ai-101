import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import { Switch } from './parts.jsx';

const STEPS = ['Read the class list', 'Write the email', 'Email Ana', 'Email Bo', 'Email Chen', 'Email Dee', 'Email Eli', 'Email Fay', 'Write the report'];

export default function Crash() {
  const [at, setAt] = useState(6);
  const [saved, setSaved] = useState(false);
  const again = saved ? [] : STEPS.slice(0, at);
  const twice = again.filter((s) => s.startsWith('Email'));
  const row = (name, f) => <div><b>{name}</b><ol>{STEPS.map((s, i) => <li key={s} class={f(i)}>{s}</li>)}</ol></div>;
  return (
    <figure class="lab p7-fig not-content">
      <Slider label="The server restarts after step" value={at} min={1} max={8} step={1} onInput={setAt} />
      <Switch label="Save progress after every step" hint="Durable execution: finished steps are recorded outside the agent" on={saved} onChange={setSaved} />
      <div class="p7-crash" aria-live="polite">
        {row('First try', (i) => (i < at ? 'ran' : 'lost'))}
        {row('After the restart', (i) => (saved && i < at ? 'kept' : i < at ? (STEPS[i].startsWith('Email') ? 'dup' : 'redo') : 'ran'))}
      </div>
      <p class="case" aria-live="polite">{saved ? `It picks up at step ${at + 1}. Nothing is done twice.` : twice.length ? `${twice.length} ${twice.length === 1 ? 'person gets' : 'people get'} the same email twice.` : 'It starts over. Only reading and writing are repeated, so no harm is done.'}</p>
    </figure>
  );
}
