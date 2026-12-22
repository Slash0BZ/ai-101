"""Train two small world models of a ball that rolls behind a wall, and save their weights.

Both see three true frames and then run on alone. "short" sees only its own last two frames. "long" has
notes that it writes for itself and passes on. Usage: python world_model.py long 600 1   (name, seconds, threads)
"""
import base64, json, sys, time
from pathlib import Path
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

N, WALL, WARM = 16, (6, 11), 3
KEYS = torch.tensor([[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], dtype=torch.float32)  # no key, left, right, up, down
yy, xx = torch.meshgrid(torch.arange(N).float(), torch.arange(N).float(), indexing="ij")
wall = torch.zeros(N, N); wall[:, WALL[0]:WALL[1]] = 1
edge = torch.zeros(N, N); edge[0] = edge[-1] = 1; edge[:, 0] = edge[:, -1] = 1


def step(p, v, a):
    """The ball rolls one square a frame. An arrow key sends it that way, and the edges send it back."""
    v = torch.where(a[:, None] > 0, KEYS[a], v)
    p = p + v
    low, high = p < 1, p > N - 2
    p = torch.where(low, 2 - p, torch.where(high, 2 * (N - 2) - p, p))
    return p, torch.where(low | high, -v, v)


def draw(p):
    d = ((xx - p[:, 0, None, None]) ** 2 + (yy - p[:, 1, None, None]) ** 2).sqrt()
    return (1.6 - d).clamp(0, 1) * (1 - wall)  # the wall hides whatever is behind it


def play(b, t, cross=False):
    """b games of t steps: t + 1 frames, and the key that led to each new frame. `cross` sends the ball at the wall."""
    p, v = torch.randint(1, N - 1, (b, 2)).float(), KEYS[torch.randint(1, 5, (b,))]
    p[:, 0] = torch.tensor([1.0, 2, 3, 4, 12, 13, 14])[torch.randint(7, (b,))]  # it starts in plain sight
    if cross: p[:, 0] = torch.randint(2, 6, (b,)).float(); v = KEYS[torch.ones(b, dtype=torch.long)]
    a, busy = torch.zeros(b, dtype=torch.long), 0.02 if cross else 0.15
    frames, keys = [draw(p)], []
    for _ in range(t):
        a = torch.where(torch.rand(b) < busy, torch.randint(1, 5, (b,)), torch.zeros(b, dtype=torch.long))
        p, v = step(p, v, a)
        frames.append(draw(p)); keys.append(a)
    return torch.stack(frames, 1), KEYS[torch.stack(keys, 1)]


class World(nn.Module):
    """Draws the next frame from the last two frames and the key pressed. With memory, it also keeps notes for itself."""
    def __init__(s, memory, c=24):
        super().__init__()
        s.c, s.memory = c, memory
        s.a = nn.Conv2d(6 + (c if memory else 0), c, 3, padding=1)
        s.b, s.o = nn.Conv2d(c, c, 3, padding=1), nn.Conv2d(c, 1, 3, padding=1)
        if memory:
            s.h = nn.Conv2d(c, c, 3, padding=1)
            with torch.no_grad():  # start out by passing the notes on unchanged, so that it can learn over many frames
                for i in range(c): s.a.weight[i, 6 + i, 1, 1] += 1; s.h.weight[i, i, 1, 1] += 1

    def forward(s, before, now, key, notes):
        b = len(now)
        x = [before[:, None], now[:, None], key[:, :, None, None].expand(b, 2, N, N), wall.expand(b, 1, N, N), edge.expand(b, 1, N, N)]
        y = F.relu(s.a(torch.cat(x + ([notes] if s.memory else []), 1)))
        y = F.relu(y + s.b(y))
        return s.o(y)[:, 0], torch.tanh(s.h(y)) if s.memory else notes


def dream(m, frames, keys, warm):
    """See `warm` true frames, then run on alone: from its notes if it has them, and otherwise from its own last frames."""
    f, raw, notes, blank = [frames[:, 0]], [], torch.zeros(len(frames), m.c, N, N), torch.zeros_like(frames[:, 0])
    for i in range(keys.shape[1]):
        alone = m.memory and i >= warm
        r, notes = m(blank if alone else f[max(i - 1, 0)], blank if alone else f[i], keys[:, i], notes)
        raw.append(r); f.append(frames[:, i + 1] if i + 1 < warm else torch.sigmoid(r))
    return torch.stack(f, 1), torch.stack(raw, 1)


def where(f):
    f = f * (f > 0.3)
    m = f.sum((-1, -2)).clamp(min=1e-6)
    return torch.stack([(f * xx).sum((-1, -2)) / m, (f * yy).sum((-1, -2)) / m], -1), m


def check(m, ahead=(1, 3, 6, 9, 12, 20, 36)):
    """How often the ball is where it should be, for random games and for balls sent behind the wall."""
    out = []
    with torch.no_grad():
        for cross in (False, True):
            f, k = play(200, WARM + ahead[-1], cross); y = dream(m, f, k, WARM)[0]; (pt, mt), (pd, md) = where(f), where(y)
            hit = (mt > 2.5) & (md > 1) & ((pt - pd).norm(dim=-1) < 1)
            out.append([round((hit.sum(0) / (mt > 2.5).sum(0).clamp(min=1))[WARM - 1 + a].item(), 2) for a in ahead])
    return f"right place after {list(ahead)} frames: {out[0]}, sent behind the wall: {out[1]}"


if __name__ == "__main__":
    LR = 2.5e-3 if sys.argv[1] == "long" else 5e-3
    name, secs = sys.argv[1], float(sys.argv[2])
    torch.set_num_threads(int(sys.argv[3]) if len(sys.argv) > 3 else 2)
    torch.manual_seed(1); np.random.seed(1)
    m = World(name == "long"); o = torch.optim.Adam(m.parameters())
    print(sum(p.numel() for p in m.parameters()), "parameters", flush=True)
    t0, i, t, good, shown = time.time(), 0, 1, 0.0, 0
    while (el := time.time() - t0) < secs:
        for g in o.param_groups: g["lr"] = LR * min(1, 1.5 * (1 - el / secs)) + 3e-5
        f, k = play(16, WARM + t - 1, cross=np.random.rand() < 0.5)
        y, raw = dream(m, f, k, WARM)
        loss = F.binary_cross_entropy_with_logits(raw[:, 1:], f[:, 2:], pos_weight=torch.tensor(3.0 if el < 0.8 * secs else 1.0))
        o.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.0); o.step(); i += 1
        # Once it is right about the last frame most of the time, it has to run on for one frame more.
        with torch.no_grad(): good = 0.99 * good + 0.01 * ((torch.sigmoid(raw[:, -1]) - f[:, -1]).abs().amax((-1, -2)) < 0.5).float().mean().item()
        if good > 0.93 and t < 24: t, good = t + 1, 0.8
        if el - shown > secs / 15: shown = el; print(i, round(el), t, round(good, 2), check(m), flush=True)
    print(check(m))
    flat = torch.cat([p.detach().flatten() for p in m.parameters()]).numpy()
    scale = float(np.abs(flat).max() / 32767)
    out = {"memory": m.memory, "c": m.c, "scale": scale, "shapes": [[n, list(p.shape)] for n, p in m.named_parameters()], "data": base64.b64encode(np.round(flat / scale).astype("<i2").tobytes()).decode()}
    Path(f"../out/part10/world-{name}.json").write_text(json.dumps(out)); torch.save(m.state_dict(), f"../out/part10/world-{name}.pt")
