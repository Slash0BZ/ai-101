import { useEffect, useRef, useState } from 'preact/hooks';
import { media } from './media.js';

let playing = null;

/** One clip at a time across the whole page. `t` is the position in seconds. */
export function useClip(name) {
  const audio = useRef(null);
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  const stop = () => { audio.current?.pause(); setOn(false); };
  useEffect(() => { setT(0); return () => { stop(); audio.current = null; }; }, [name]);
  useEffect(() => {
    if (!on) return;
    let id;
    const tick = () => { if (audio.current) setT(audio.current.currentTime); id = requestAnimationFrame(tick); };
    tick();
    return () => cancelAnimationFrame(id);
  }, [on]);
  function toggle(from = 0) {
    if (on) { stop(); return; }
    playing?.();
    if (!audio.current) { audio.current = new Audio(media(name)); audio.current.onended = () => setOn(false); }
    playing = stop;
    audio.current.currentTime = from;
    audio.current.play().then(() => setOn(true), () => setOn(false));
  }
  return { on, t, toggle, stop };
}

export function PlayButton({ clip, label, stopLabel = 'Stop' }) {
  return (
    <button type="button" class="go p3-play" onClick={() => clip.toggle()}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">{clip.on ? <rect x="2" y="2" width="12" height="12" rx="1" /> : <path d="M3 1.5v13l11-6.5z" />}</svg>
      {clip.on ? stopLabel : label}
    </button>
  );
}
