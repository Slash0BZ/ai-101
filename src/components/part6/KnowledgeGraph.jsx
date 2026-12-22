import { useState } from 'preact/hooks';
import data from '../../data/part6/graph.json';

const W = 440, H = 526;
const AT = {
  'Hale Library': [70, 24], 'Learning Center': [225, 24],
  'CS 110': [100, 90], 'Lena Fisk': [225, 90], 'MA 120': [365, 90],
  'Omar Haddad': [66, 150], 'Pia Lund': [392, 150],
  'CS 201': [110, 210], 'CS 210': [225, 210], 'MA 210': [340, 210],
  'CS 330': [165, 300], 'CS 340': [285, 300],
  'Tomas Berg': [58, 352], 'Ana Ruiz': [390, 352],
  'CS 455': [165, 398], 'CS 480': [285, 398],
  'Systems Lab': [62, 440], 'Rover Lab': [385, 440],
  'Dunn Hall': [62, 502], March: [255, 502], 'Keller Hall': [380, 502],
};
const kind = (n) => (/^[A-Z]{2} \d/.test(n) ? 'course' : /Lab|Center|Hall|Library/.test(n) ? 'place' : 'person');
const facts = data.facts;
const from = (o, r) => facts.filter((f) => f.o === o && f.r === r);

/** Follow the links. These run on the facts that the model extracted, nothing else. */
const WALKS = {
  robotics() {
    const used = [], todo = ['CS 480'];
    for (const c of todo) facts.filter((f) => f.s === c && f.r === 'requires').forEach((f) => { used.push(f); if (!todo.includes(f.o)) todo.push(f.o); });
    return { used, answer: todo.slice(1).sort() };
  },
  keller() {
    const labs = from('Keller Hall', 'located in');
    const heads = labs.flatMap((l) => [...from(l.s, 'leads'), ...from(l.s, 'works in')]);
    const taught = heads.flatMap((p) => from(p.s, 'taught by'));
    return { used: [...labs, ...heads, ...taught], answer: taught.map((f) => f.s) };
  },
  teacher() {
    const used = facts.filter((f) => f.s === 'CS 210' && f.r === 'taught by');
    return { used, answer: used.map((f) => f.o) };
  },
};

export default function KnowledgeGraph() {
  const [qid, setQid] = useState('robotics');
  const [node, setNode] = useState(null);
  const q = data.questions.find((x) => x.id === qid);
  const walk = WALKS[qid]();
  const used = node ? facts.filter((f) => f.s === node || f.o === node) : walk.used;
  const lit = new Set(used.flatMap((f) => [f.s, f.o]));
  return (
    <figure class="lab not-content">
      <label class="pick">Student question
        <select value={qid} onChange={(e) => { setQid(e.currentTarget.value); setNode(null); }}>{data.questions.map((x) => <option value={x.id} key={x.id}>{x.q}</option>)}</select>
      </label>
      <svg class="p6-graph" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Knowledge graph of courses, people and places. Highlighted links answer the question.">
        {facts.map((f, i) => { const [a, b] = [AT[f.s], AT[f.o]]; return <line key={i} class={used.includes(f) ? 'on' : ''} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />; })}
        {Object.entries(AT).map(([n, [x, y]]) => { const w = n.length * 7.6 + 18; return (
          <g key={n} class={`${kind(n)} ${lit.has(n) ? 'on' : ''}`} role="button" tabIndex={0} aria-label={n} onClick={() => setNode(node === n ? null : n)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setNode(node === n ? null : n))}>
            <rect x={x - w / 2} y={y - 15} width={w} height="30" rx={kind(n) === 'person' ? 15 : 5} /><text x={x} y={y + 5} text-anchor="middle">{n}</text>
          </g>); })}
      </svg>
      <p class="p6-facts" aria-live="polite">{node ? <strong>{node}: </strong> : <strong>Links followed: </strong>}{used.map((f, i) => <span key={i}>{f.s} {f.r} {f.o}</span>)}{node && <button type="button" onClick={() => setNode(null)}>Back to the question</button>}</p>
      <div class="p6-pair">
        <div class={q.ok ? 'first' : ''}><p class="sub">Search, send the top four of 16 passages</p><ul>{q.top.map((i) => <li key={i}>{data.passages[i]}</li>)}</ul><p class="p6-said">{q.text}</p></div>
        <div class="first"><p class="sub">Follow the links</p><p class="p6-said">{walk.answer.join(', ')}</p><p class="sub">{walk.used.length} {walk.used.length === 1 ? 'link' : 'links'} followed by ordinary code.</p></div>
      </div>
      <p class="sub"><strong>A right answer:</strong> {q.rule}</p>
      <p class={`check ${q.ok ? 'yes' : 'no'}`}><span aria-hidden="true">{q.ok ? '✓' : '✕'}</span><span class="grow">{q.note}</span></p>
    </figure>
  );
}
