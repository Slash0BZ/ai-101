import { useState } from 'preact/hooks';
import data from '../../data/part5/swap.json';

/** The same two answers, shown to a judge in both orders. */
export default function SwapOrder() {
  const [n, setN] = useState(0);
  const [swapped, setSwapped] = useState(false);
  const p = data.pairs[n];
  const order = swapped ? [p.b, p.a] : [p.a, p.b];
  const chosen = swapped ? p.second : p.first;
  const flips = data.pairs.filter((x) => (x.first === 0) === (x.second === 0)).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Pair {n + 1} of {data.pairs.length}</p>
        <div class="lab-actions"><button type="button" disabled={n === 0} onClick={() => { setN(n - 1); setSwapped(false); }}>Back</button><button type="button" disabled={n === data.pairs.length - 1} onClick={() => { setN(n + 1); setSwapped(false); }}>Next</button></div></div>
      <p class="p5-ask">{p.q}</p>
      <div class="p5-pair" aria-live="polite">{order.map((x, i) => <div key={i} class={chosen === i ? 'won' : ''}><p class="case">Answer {'AB'[i]}</p><p>{x}</p><p class="p5-pick">{chosen === i ? 'The judge picks this one' : ''}</p></div>)}</div>
      <div class="lab-foot"><button type="button" class="go" onClick={() => setSwapped(!swapped)}>Swap the order</button>
        <p>{swapped ? (((p.first === 0) === (p.second === 0)) ? 'The judge changed its mind. Only the order was different.' : 'The judge stayed with the same answer.') : 'Swap the two answers and see whether the judge still picks the same one.'}</p></div>
      <p class="sub">Over all {data.pairs.length} pairs, the order alone changed the winner {flips} times. The judge picked answer A in {data.pairs.filter((x) => x.first === 0).length + data.pairs.filter((x) => x.second === 0).length} of {data.pairs.length * 2} comparisons.</p>
    </figure>
  );
}
