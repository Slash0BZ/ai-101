import { useState } from 'preact/hooks';

// Dollars per million tokens for a middle-priced model, December 2026: new text and text read from the cache.
const NEW = 2;
const CACHED = 0.1;
const BLOCKS = {
  time: { name: 'The current time', tok: 20, moves: true },
  pages: { name: 'Pages found for this question', tok: 2000, moves: true },
  tools: { name: 'Tool definitions', tok: 3000 },
  rules: { name: 'Instructions', tok: 1500 },
  book: { name: 'Student handbook', tok: 14000 },
  ask: { name: 'The new message', tok: 60, moves: true, last: true },
};
const START = ['time', 'tools', 'pages', 'rules', 'book', 'ask'];
const n = (v) => v.toLocaleString('en-US');
const total = START.reduce((s, id) => s + BLOCKS[id].tok, 0);
const price = (order) => {
  const cut = order.findIndex((id) => BLOCKS[id].moves);
  const kept = order.slice(0, cut).reduce((s, id) => s + BLOCKS[id].tok, 0);
  return { cut, kept, cost: (kept * CACHED + (total - kept) * NEW) / 100 };
};
const best = price(['tools', 'rules', 'book', 'time', 'pages', 'ask']).cost;

export default function PrefixCache() {
  const [order, setOrder] = useState(START);
  const { cut, kept, cost } = price(order);
  const move = (i, d) => {
    const next = [...order];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setOrder(next);
  };
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">One request, from top to bottom</p>
        <div class="lab-actions"><button type="button" onClick={() => setOrder(START)} disabled={order === START}>Start over</button></div></div>
      <ol class="p4-blocks">
        {order.map((id, i) => {
          const b = BLOCKS[id];
          const hit = i < cut;
          return (
            <li key={id} class={hit ? 'hit' : 'miss'} style={{ '--h': `${Math.max(3.5, Math.sqrt(b.tok) / 19)}rem` }}>
              <span class="p4-name"><b>{b.name}</b><small>{n(b.tok)} tokens, {b.moves ? 'different every time' : 'always the same'}</small></span>
              <span class="p4-state">{hit ? 'From the cache' : b.moves ? 'New' : 'Read again'}</span>
              {b.last ? <span class="p4-arrows" /> : <span class="p4-arrows">
                <button type="button" aria-label={`Move ${b.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>{'\u2191'}</button>
                <button type="button" aria-label={`Move ${b.name} down`} disabled={i === order.length - 2} onClick={() => move(i, 1)}>{'\u2193'}</button>
              </span>}
            </li>
          );
        })}
      </ol>
      <div class="p4-tiles" aria-live="polite">
        <div><p>Read from the cache</p><strong>{Math.round((kept / total) * 100)}%</strong></div>
        <div><p>Reading cost of 10,000 requests</p><strong>${cost >= 100 ? Math.round(cost) : cost.toFixed(0)}</strong></div>
      </div>
      <p>{cost <= best + 0.001 ? <><strong>That is the best order.</strong> Everything that stays the same comes first, and everything that changes comes last.</> : <>The request changes for the first time at <strong>{BLOCKS[order[cut]].name.toLowerCase()}</strong>, so everything from there on is read again.</>}</p>
    </figure>
  );
}
