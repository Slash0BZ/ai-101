import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';

// at: [x, y] in the wide drawing and in the narrow one.
const NODES = {
  browser: { name: 'Browser', at: [[8, 118], [128, 6]], does: 'What the student sees. Anyone can read everything in it, so it holds no secrets.' },
  backend: { name: 'Backend', at: [[178, 118], [128, 98]], does: 'Your own server. It checks who is asking, gathers the context, calls the model and keeps the keys.' },
  guard: { name: 'Guardrail', at: [[178, 20], [4, 98]], does: 'Checks a message before the model reads it, and an answer before the student does.' },
  queue: { name: 'Queue', at: [[348, 20], [252, 98]], does: 'A waiting line for work that cannot or need not start right now, such as a long report.' },
  state: { name: 'State', at: [[178, 216], [4, 190]], does: 'The database with conversations, users and unfinished work. The model itself remembers nothing.' },
  search: { name: 'Search index', at: [[348, 216], [252, 190]], does: 'The pages, cut up and ready to search.' },
  pipe: { name: 'Data pipeline', at: [[560, 216], [252, 282]], does: 'Collects new and changed pages, cleans them and updates the index, every night or every minute.' },
  gate: { name: 'Model gateway', at: [[348, 118], [128, 190]], does: 'One door for all model calls. It chooses the provider, retries, counts tokens and enforces limits.' },
  a: { name: 'Provider A', at: [[560, 76], [4, 282]], does: 'The company whose model you normally use.' },
  b: { name: 'Provider B', at: [[560, 146], [128, 282]], does: 'A second company or your own server, for when the first one fails.' },
};
const EDGES = [['browser', 'backend'], ['backend', 'guard'], ['backend', 'queue'], ['backend', 'state'], ['backend', 'search'], ['pipe', 'search'], ['backend', 'gate'], ['gate', 'a'], ['gate', 'b']];

const DAYS = [
  { id: 'ok', name: 'A normal day', path: ['browser', 'backend', 'guard', 'state', 'search', 'gate', 'a'],
    on: 'The answer starts to appear after a second or two. The message has passed through seven parts, and only one of them is the model.' },
  { id: 'down', name: 'Provider A is down', hit: 'a', fix: 'a fallback', part: 'b', path: ['browser', 'backend', 'gate', 'b'],
    off: 'Every student sees an error until Provider A is back. You can only wait.',
    on: 'The gateway notices the errors and sends the same request to Provider B. The answers read a little differently, and most students notice nothing.' },
  { id: 'rush', name: 'Everyone at once', hit: 'gate', fix: 'a queue', part: 'queue', path: ['browser', 'backend', 'queue', 'gate', 'a'],
    off: 'The provider accepts a fixed number of requests a minute and refuses the rest. Some students get an answer and others get an error.',
    on: 'Requests wait in line and leave at a speed the provider accepts. Students wait a little longer, and the page tells them so.' },
  { id: 'restart', name: 'A server restarts', hit: 'backend', fix: 'saved state', part: 'state', path: ['browser', 'backend', 'state', 'gate', 'a'],
    off: 'The conversation lived in the memory of that server. The student asks a follow-up question, and the assistant has no idea what they mean.',
    on: 'The conversation is in a database. Any server can load it and carry on.' },
  { id: 'pages', name: 'A rule changes', hit: 'search', fix: 'a data pipeline', part: 'pipe', path: ['pipe', 'search', 'backend', 'gate', 'a'],
    off: 'The website shows the new refund rule and the index still holds the old one. The assistant quotes the old rule, politely and with a link.',
    on: 'The pipeline sees that the page changed, replaces the old passages and records when it did so.' },
];

function Drawing({ wide, day, fixed, sel, onPick }) {
  const i = wide ? 0 : 1;
  const [w, h] = wide ? [124, 52] : [104, 48];
  const mid = (k) => [NODES[k].at[i][0] + w / 2, NODES[k].at[i][1] + h / 2];
  const lit = (k) => (fixed || !day.off ? day.path.includes(k) : k === 'browser' || day.path.includes(k) && k !== day.part);
  return (
    <svg class={`p9-map ${wide ? 'wide' : 'narrow'}`} viewBox={wide ? '0 0 692 276' : '0 0 360 336'} role="group" aria-label="The parts of the product and how they connect">
      {EDGES.map(([a, b]) => { const [p, q] = [mid(a), mid(b)]; return <line key={a + b} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class={lit(a) && lit(b) ? 'lit' : ''} />; })}
      {Object.entries(NODES).map(([k, n]) => {
        const broken = day.hit === k && !fixed;
        return (
          <g key={k} role="button" tabindex="0" aria-pressed={sel === k} aria-label={n.name + (broken ? ', in trouble' : '')} class={`${lit(k) ? 'lit' : ''} ${broken ? 'broken' : ''} ${day.part === k && fixed ? 'helps' : ''} ${sel === k ? 'sel' : ''}`}
            onClick={() => onPick(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(k); } }}>
            <rect x={n.at[i][0]} y={n.at[i][1]} width={w} height={h} rx="8" />
            <text x={mid(k)[0]} y={mid(k)[1] + 5} text-anchor="middle">{broken ? `\u2715 ${n.name}` : n.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** The parts of an AI product, and what each one is for when something goes wrong. */
export default function Parts() {
  const [id, setId] = useState('ok');
  const [fixed, setFixed] = useState(false);
  const [sel, setSel] = useState('gate');
  const day = DAYS.find((d) => d.id === id);
  const props = { day, fixed, sel, onPick: setSel };
  return (
    <figure class="lab not-content">
      <Seg label="What happens" options={DAYS.map((d) => ({ value: d.id, label: d.name }))} value={id} onChange={(v) => { setId(v); setFixed(false); if (v !== 'ok') setSel(DAYS.find((d) => d.id === v).hit); }} />
      <Drawing wide {...props} />
      <Drawing {...props} />
      <p class="p9-role" aria-live="polite"><strong>{NODES[sel].name}.</strong> {NODES[sel].does}</p>
      <div class="p9-out">
        {day.off && <Seg label="Protection" options={[{ value: false, label: `Without ${day.fix}` }, { value: true, label: `With ${day.fix}` }]} value={fixed} onChange={(v) => { setFixed(v); setSel(v ? day.part : day.hit); }} />}
        <p aria-live="polite">{day.off && !fixed ? day.off : day.on}</p>
      </div>
      <p class="sub">Tap any part to see its job.</p>
    </figure>
  );
}
