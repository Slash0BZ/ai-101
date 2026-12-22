import { useState } from 'preact/hooks';

export const pct = (p) => (p >= 0.995 ? (p > 0.9995 ? '100%' : '99%+') : p >= 0.1 ? `${Math.round(p * 100)}%` : p >= 0.001 ? `${(p * 100).toFixed(1)}%` : '<0.1%');
/** Makes the space or line break inside a token visible. */
export const show = (t) => t.replace(/^ /, '\u00b7').replace(/\n/g, '\u21b5');

export function Seg({ label, options, value, onChange }) {
  return (
    <div class="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button type="button" key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Slider({ label, value, min, max, step, onInput, format = (v) => v }) {
  return (
    <label class="slider">
      <span>{label} <output>{format(value)}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} style={{ '--at': `${((value - min) / (max - min)) * 100}%` }} onInput={(e) => onInput(Number(e.currentTarget.value))} />
    </label>
  );
}

/** A question with one commit. The answer stays hidden until the reader chooses. */
export function Predict({ question, options, answer, children }) {
  const [pick, setPick] = useState(null);
  return (
    <section class="decide not-content">
      <p class="decide-q">{question}</p>
      <div class="decide-opts">
        {options.map((o, i) => (
          <button type="button" key={i} disabled={pick !== null} class={pick === null ? '' : i === answer ? 'is-right' : i === pick ? 'is-wrong' : 'is-off'} onClick={() => setPick(i)}>
            {o}
            {pick !== null && i === answer && <b> Correct</b>}
            {pick === i && i !== answer && <b> Your pick</b>}
          </button>
        ))}
      </div>
      <div class="decide-why" hidden={pick === null} aria-live="polite">{children}</div>
    </section>
  );
}

/** Two pieces of work side by side: one sound, one subtly broken. */
export function Judge({ setup, a, b, broken, why, tell }) {
  const [pick, setPick] = useState(null);
  const card = (k, w) => (
    <article class={`work ${pick ? (k === broken ? 'is-broken' : 'is-sound') : ''}`}>
      <h4>{w.title}</h4>
      {w.lines.map((l) => <p key={l}>{l}</p>)}
      {pick ? <p class="verdict">{k === broken ? 'Broken' : 'Sound'}</p> : <button type="button" onClick={() => setPick(k)}>This one is broken</button>}
    </article>
  );
  return (
    <section class="judge not-content">
      <p class="judge-setup">{setup}</p>
      <div class="judge-pair">{card('a', a)}{card('b', b)}</div>
      {pick && <div class="judge-why" aria-live="polite"><p><strong>{pick === broken ? 'You caught it.' : 'Look again.'}</strong> {why}</p><p><strong>What to look for:</strong> {tell}</p></div>}
    </section>
  );
}

/** The standard vocabulary of a lesson. Static, so it needs no client directive. */
export function Terms({ items }) {
  return <dl class="terms not-content">{items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
}

/** Several reasonable next steps. Every one opens to show what it buys and what it costs. */
export function NextStep({ question, options, best }) {
  const [open, setOpen] = useState(null);
  return (
    <section class="decide not-content">
      <p class="decide-q">{question}</p>
      <div class="steps">
        {options.map((o, i) => (
          <div key={i} class={`step ${open === i ? 'is-open' : ''}`}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{o.label}</button>
            {open === i && <p>{i === best && <strong>Start here. </strong>}{o.why}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
