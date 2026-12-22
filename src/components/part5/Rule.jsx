/** What a good answer to one question gives, and the line on the page it comes from. */
export function Rule({ q }) {
  return (
    <div class="p5-rule">
      <p><strong>A good answer:</strong> {q.rule}</p>
      {q.source.map((s) => <p class="p5-source" key={s.page}><strong>From {'\u201c'}{s.page}{'\u201d'}:</strong> {'\u201c'}{s.text}{'\u201d'}</p>)}
      {!q.source.length && <p class="p5-source"><strong>The pages:</strong> No page covers this.</p>}
    </div>
  );
}

/** The checks behind every verdict on an answer of the help assistant. */
export const CHECKS = ['Gives the answer', 'Every fact is on a page', 'Same language as the question'];

/** The three checks, each with a yes or a no, and the reason when one fails. */
export function Checks({ names, run }) {
  return (
    <div class="p5-checks">
      <ul>{names.map((n, i) => { const ok = !run.broke?.includes(String(i + 1)); return <li key={n} class={ok ? 'ok' : ''}><i role="img" aria-label={ok ? 'Yes' : 'No'}>{ok ? '\u2713' : '\u2715'}</i>{n}</li>; })}</ul>
      {run.why && <p>{run.why}</p>}
    </div>
  );
}
