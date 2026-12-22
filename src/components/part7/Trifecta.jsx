import { useState } from 'preact/hooks';
import { Switch } from './parts.jsx';

const OUT = {
  '': ['A calculator', 'Harmless, and not very useful.'],
  p: ['A private notebook helper', 'It reads your files and shows the answer only to you. No stranger’s text reaches it, so nobody else can steer it.'],
  u: ['A web page summarizer', 'A bad page can make the summary wrong. There is nothing secret to steal and no way to act.'],
  o: ['An email sender', 'It sends what you type. It has nothing private to leak and reads nothing from strangers.'],
  pu: ['An inbox summarizer', 'A bad email can still twist the summary that you read. It cannot carry anything away. Check that it does not load images or links, because those are ways out too.'],
  po: ['A report mailer', 'It reads company data and emails it to a fixed list. Safe while every input comes from people you trust. One feedback form in the data changes that.'],
  uo: ['A public social media bot', 'Strangers can make it post silly things in your name. That is embarrassing, but no private data is lost.'],
  puo: ['Everything an attacker needs', 'Someone writes an email, the agent reads it, takes your private data and sends it out. No password was stolen and no software was broken into.'],
};

export default function Trifecta() {
  const [on, setOn] = useState({ p: true, u: true, o: true });
  const key = ['p', 'u', 'o'].filter((k) => on[k]).join('');
  const [name, text] = OUT[key];
  const c = (id, cx, cy, t, tx, ty) => <g class={on[id] ? 'on' : ''}><circle cx={cx} cy={cy} r="88" /><text x={tx} y={ty} text-anchor="middle">{t}</text></g>;
  return (
    <figure class="lab p7-fig not-content">
      <div class="p7-tri">
        <svg viewBox="0 0 340 300" role="img" aria-label={key === 'puo' ? 'All three overlap' : 'The three do not all overlap'}>
          {c('p', 170, 100, 'Private data', 170, 58)}
          {c('u', 112, 196, 'Outside text', 86, 224)}
          {c('o', 228, 196, 'A way out', 254, 224)}
          {key === 'puo' && <g class="mid"><circle cx="170" cy="166" r="25" /><text x="170" y="174" text-anchor="middle">!</text></g>}
        </svg>
        <div class="p7-switches one">
          <Switch label="It can see private data" hint="Email, files, customer records" on={on.p} onChange={(v) => setOn({ ...on, p: v })} />
          <Switch label="It reads text from outside" hint="Web pages, incoming email, uploads" on={on.u} onChange={(v) => setOn({ ...on, u: v })} />
          <Switch label="It can send something out" hint="Email, web requests, public comments" on={on.o} onChange={(v) => setOn({ ...on, o: v })} />
        </div>
      </div>
      <div class="p7-note" aria-live="polite"><p class="case">{name}</p><p>{text}</p></div>
    </figure>
  );
}
