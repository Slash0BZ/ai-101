import { useState } from 'preact/hooks';
import data from '../data/window.json';

const turns = [...data.turns, { u: data.question.text, ut: data.question.tokens, mt: 0 }];
const sent = turns.map((t, i) => data.system.tokens + turns.slice(0, i).reduce((n, x) => n + x.ut + x.mt, 0) + t.ut);

export default function Resend() {
  const [n, setN] = useState(1);
  const total = sent.slice(0, n).reduce((a, b) => a + b, 0);
  const top = sent[sent.length - 1];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Message {n} of {turns.length}</p>
        <div class="lab-actions"><button type="button" onClick={() => setN(1)} disabled={n === 1}>Start over</button></div></div>
      <div class="resend" role="img" aria-label={`Tokens sent with each message: ${sent.slice(0, n).join(', ')}`}>
        {turns.map((t, i) => (
          <div key={i} class={i < n ? 'on' : ''}>
            <div class="col">
              {i < n && <output>{sent[i]}</output>}
              <span class="stack" style={{ height: `${i < n ? (sent[i] / top) * 100 : 0}%` }}><i style={{ flex: data.system.tokens }} /><i class="old" style={{ flex: sent[i] - data.system.tokens - t.ut }} /><i class="new" style={{ flex: t.ut }} /></span>
            </div>
            <small>{i + 1}</small>
          </div>
        ))}
      </div>
      <p class="legend"><span><i class="new" />New message</span><span><i class="old" />Earlier conversation, sent again</span><span><i />Instructions, sent again</span></p>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setN(Math.min(turns.length, n + 1))} disabled={n === turns.length}>Send the next message</button>
        <p aria-live="polite">Maya typed “{turns[n - 1].u}” That is {turns[n - 1].ut} tokens. The app sent <strong>{sent[n - 1]}</strong>, and <strong>{total.toLocaleString('en-US')}</strong> so far.</p>
      </div>
    </figure>
  );
}
