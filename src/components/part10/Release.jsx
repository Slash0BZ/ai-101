import { useState } from 'preact/hooks';

const CASES = [
  { t: 'A small open model', facts: ['Writes and translates about as well as last year’s models.', 'In danger tests it finds nothing that a search engine would not.', 'The makers want to publish the weights.'], best: 'open',
    why: 'The weights add little risk, and many people gain from them. Someone still has to run the tests, because “it is small” is not evidence.' },
  { t: 'A strong model that can break into systems', facts: ['Finds and exploits unknown security holes without a person guiding each step.', 'The same skill lets defenders find and fix those holes first.', 'A filter stops most attack requests, and sometimes blocks honest security work.'], best: 'split',
    why: 'This is what happened in 2026. Anthropic sells one model as Fable, with strong safeguards for everyone, and as Mythos, with fewer safeguards for vetted groups. OpenAI gave Astra’s full cyber skills to a limited group of testers.' },
  { t: 'A model with unclear biology results', facts: ['Experts disagree whether it could help a beginner make something dangerous.', 'The test was run once, and the model may have noticed that it was a test.', 'A competitor launches next week.'], best: 'hold',
    why: 'The evidence cannot rule the danger out, so the next step is a better test, or safeguards strong enough to cover the worse case. The competitor’s date tells you nothing about the risk.' },
  { t: 'Weights that help with cyberattacks', facts: ['As good at attacks as the best closed models were a year ago.', 'Its refusals can be trained away in an afternoon.', 'The makers want to publish the weights.'], best: 'hold',
    why: 'Published weights cannot be called back, and nobody can put a filter around someone else’s copy. Some experts answer that defenders have had a year to prepare and that open weights help them too. That is the open-weight debate in one case.' },
];
const OPTIONS = [
  { id: 'open', label: 'Publish the weights', hint: 'Anyone can run and change it' },
  { id: 'wide', label: 'Sell it to everyone', hint: 'Through an API, with filters' },
  { id: 'split', label: 'Two versions', hint: 'Filtered for all, full for vetted users' },
  { id: 'hold', label: 'Wait', hint: 'Test more or add safeguards first' },
];

export default function Release() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const c = CASES[n];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">{c.t}</p><p class="sub">Decision {n + 1} of {CASES.length}</p></div>
      <ul class="p10-facts">{c.facts.map((f) => <li key={f}>{f}</li>)}</ul>
      <p class="case">What would you do?</p>
      <div class="kinds stages" role="group" aria-label="Your decision">
        {OPTIONS.map((o) => <button type="button" key={o.id} disabled={pick !== null} class={pick ? (o.id === c.best ? 'is-right' : o.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(o.id)}>{o.label}<small>{o.hint}</small></button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.best ? 'We would too.' : `We would choose “${OPTIONS.find((o) => o.id === c.best).label.toLowerCase()}”.`}</strong> {c.why}</p>
        <button type="button" class="go" onClick={() => { setN((n + 1) % CASES.length); setPick(null); }}>{n === CASES.length - 1 ? 'Start again' : 'Next decision'}</button></div>}
    </figure>
  );
}
