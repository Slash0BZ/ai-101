"""Train a pole balancer in simulation, then test it on motors it never met.

The controller sees the cart and the pole a little late, as on a real robot. Each version is
trained on a different spread of motor strengths, and tested on a grid of true strengths.
"""
import json
import numpy as np

T, DT, LATE = 300, 0.02, 8
rng = np.random.default_rng(0)


def run(gains, motor, length, seed_noise):
    """gains (P,4), motor (E,), length (E,): share of the time each policy keeps each pole up."""
    P, E = len(gains), len(motor)
    s = np.repeat(seed_noise[None], P, 0).copy()  # P, E, 4
    old = [s.copy()] * (LATE + 1)
    up = np.ones((P, E), bool); alive = np.zeros((P, E))
    for _ in range(T):
        seen = old[0]
        f = np.clip(np.einsum("pi,pei->pe", gains, seen), -1, 1) * 10 * motor
        x, v, a, w = np.moveaxis(s, -1, 0)
        sn, cs = np.sin(a), np.cos(a)
        tmp = (f + 0.1 * length * w**2 * sn) / 1.1
        acc = (9.8 * sn - cs * tmp) / (length * (4 / 3 - 0.1 * cs**2 / 1.1))
        xa = tmp - 0.1 * length * acc * cs / 1.1
        s = np.stack([x + DT * v, v + DT * xa, a + DT * w, w + DT * acc], -1)
        up &= (np.abs(s[..., 0]) < 2.4) & (np.abs(s[..., 2]) < 0.35)
        s[~up] = 0
        alive += up
        old = old[1:] + [s.copy()]
    return alive / T, up


def train(low, high, seed):
    r = np.random.default_rng(seed)
    mu, sd = np.zeros(4), np.array([1.0, 1.0, 6.0, 2.0])
    for _ in range(40):
        g = mu + sd * r.standard_normal((96, 4))
        motor = np.exp(r.uniform(np.log(low), np.log(high), 24))
        a, up = run(g, motor, np.full(24, 0.5), r.uniform(-0.08, 0.08, (24, 4)))
        score = a.mean(1) + up.mean(1) - 0.002 * np.abs(g).mean(1)
        best = g[np.argsort(-score)[:12]]
        mu, sd = best.mean(0), best.std(0) + 0.02
    return mu


GRID = np.round(np.exp(np.linspace(np.log(0.2), np.log(5), 25)), 3)
out = {"grid": GRID.tolist(), "runs": []}
for name, low, high in [("exact", 1, 1.0001), ("narrow", 0.7, 1.4), ("wide", 0.4, 2.5), ("extreme", 0.2, 5)]:
    ups = []
    for seed in range(5):
        g = train(low, high, seed)
        m = np.repeat(GRID, 40)
        _, up = run(g[None], m, np.full(len(m), 0.5), np.random.default_rng(99).uniform(-0.08, 0.08, (len(m), 4)))
        ups.append(up[0].reshape(len(GRID), 40).mean(1))
    u = np.mean(ups, 0)
    out["runs"].append({"id": name, "low": low, "high": round(high, 2), "up": np.round(u, 3).tolist()})
    print(name, np.round(u[::2], 2), flush=True)
json.dump(out, open("../out/part10/sim.json", "w"))
