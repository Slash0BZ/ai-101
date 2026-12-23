import { useState } from 'preact/hooks';

// The first line of the text in Shannon's 1951 paper, and what his reader got. A dash is a letter guessed right.
const TEXT = 'THE ROOM WAS NOT VERY LIGHT A SMALL OBLONG';
const READER = '----ROO------NOT-V-----I------SM----OBL---';
const KEYS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const count = (list) => list.filter(Boolean).length;

export default function Shannon() {
  const [got, setGot] = useState([]);
  const n = got.length, done = n === TEXT.length;
  const guess = (k) => { if (!done) setGot([...got, k === TEXT[n]]); };
  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (KEYS.includes(k)) guess(k);
    // On a focused button, the space bar would press that button again.
    else if (e.key === ' ') { e.preventDefault(); guess(' '); }
  };
  const theirs = count([...READER].slice(0, n).map((c) => c === '-'));
  let at = 0;
  return (
    <figure class="lab not-content" onKeyDown={onKeyDown}>
      <p class="p2-guess" aria-label={`Text so far: ${TEXT.slice(0, n) || 'nothing yet'}`}>
        {TEXT.split(' ').map((w) => {
          const cells = [...w, ...(at + w.length < TEXT.length ? [' '] : [])].map((c) => { const j = at; at += 1; return <i key={j} class={`${j >= n ? '' : got[j] ? 'ok' : 'miss'}${j === n ? ' now' : ''}`}>{j < n ? c : ''}</i>; });
          return <span key={at}>{cells}</span>;
        })}
      </p>
      {!done && <div class="p2-keys" role="group" aria-label="Guess the next letter">
        {KEYS.map((k) => <button type="button" key={k} onClick={() => guess(k)}>{k}</button>)}
        <button type="button" class="space" onClick={() => guess(' ')}>space</button>
      </div>}
      <div class="lab-foot">
        <p aria-live="polite">{n === 0
          ? 'Guess the first letter. A wrong guess is shown in yellow, and you go on to the next letter.'
          : done
            ? <><strong>You got {count(got)} of {n}.</strong> Shannon’s reader got {theirs}. Look at where you went wrong. It is probably at the start of words, where many letters are possible. After that, the rest of the word is easy.</>
            : <><strong>{count(got)} of {n} right.</strong> Shannon’s reader had {theirs} at this point.</>}</p>
        <div class="lab-actions">
          <button type="button" disabled={!n} onClick={() => setGot([])}>Start over</button>
          {!done && <button type="button" onClick={() => setGot([...READER].map((c, j) => (j < n ? got[j] : c === '-')))}>Let Shannon’s reader finish</button>}
        </div>
      </div>
    </figure>
  );
}
