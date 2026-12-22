/** A gripper that follows plans from a slow model. 50 moves a second, for six seconds. */
export const HZ = 50;
export const END = 6;

export function run({ chunk, think, moves, overlap }) {
  let x = 0, plan = [], look = null, ready = null, idle = 0, done = null;
  const target = (s) => (moves && s >= 1.5 ? 28 : 60);
  const path = [], cup = [], still = [], lead = Math.round(think * HZ);
  for (let i = 0; i <= END * HZ; i++) {
    const t = i / HZ;
    // Take a picture and start thinking, either when the plan runs out or a little before.
    if (ready === null && plan.length <= (overlap ? lead : 0)) { look = target(t); ready = i + lead; }
    if (ready !== null && i >= ready) {
      plan = [];
      let y = x;
      for (let k = 0; k < chunk; k++) { y += Math.max(-1, Math.min(1, (look - y) * 0.25)); plan.push(y); }
      ready = null;
    }
    if (plan.length) { x = plan.shift(); still.push(false); } else { idle++; still.push(true); }
    path.push(x); cup.push(target(t));
    if (Math.abs(x - target(t)) < 1.5 && (!moves || t >= 1.5)) done ??= t; else done = null;
  }
  return { path, cup, still, done, idle: idle / path.length };
}
