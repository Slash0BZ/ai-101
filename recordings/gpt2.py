"""A small GPT-2 in numpy, so the recordings need no deep learning framework."""

import json, h5py, numpy as np, regex as re
from pathlib import Path

HERE = Path(__file__).parent
D = str(HERE / "models") + "/"
bs = list(range(33, 127)) + list(range(161, 173)) + list(range(174, 256))
cs = bs[:]
n = 0
for b in range(256):
    if b not in bs:
        bs.append(b)
        cs.append(256 + n)
        n += 1
b2u = {b: chr(c) for b, c in zip(bs, cs)}
u2b = {v: k for k, v in b2u.items()}
enc = json.load(open(D + "gpt2-vocab.json"))
dec = {v: k for k, v in enc.items()}
mer = {
    tuple(l.split()): i
    for i, l in enumerate(open(D + "gpt2-merges.txt", encoding="utf8").read().split("\n")[1:-1])
}
pat = re.compile(r"""'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+""")


def encode(t):
    o = []
    for w in pat.findall(t):
        p = [b2u[b] for b in w.encode()]
        while len(p) > 1:
            r = [(mer.get((p[i], p[i + 1]), 1e9), i) for i in range(len(p) - 1)]
            m, i = min(r)
            if m == 1e9:
                break
            p[i : i + 2] = [p[i] + p[i + 1]]
        o += [enc[x] for x in p]
    return o


def tb(i):
    return bytes(u2b[c] for c in dec[i])


def decode(ids):
    return b"".join(tb(i) for i in ids).decode("utf8", "replace")


class GPT:
    def __init__(s, path=D + "gpt2-large.h5", H=20):
        f = h5py.File(path)
        s.H = H
        P = {}
        f.visititems(
            lambda k, v: (
                P.__setitem__(k.split("transformer/", 2)[-1].replace(":0", ""), v[()].astype(np.float32))
                if hasattr(v, "shape")
                else None
            )
        )
        s.P = P
        s.wte = P[[k for k in P if "wte" in k][0]]
        s.wpe = P[[k for k in P if "wpe" in k][0]]
        s.L = 1 + max(int(k.split("._")[1].split("/")[0]) for k in P if k.startswith("h_._"))

    def ln(s, x, k):
        m = x.mean(-1, keepdims=True)
        v = x.var(-1, keepdims=True)
        return (x - m) / np.sqrt(v + np.float32(1e-5)) * s.P[k + "/gamma"] + s.P[k + "/beta"]

    def __call__(s, ids, past=None):
        """ids (B,T); past list of (k,v) (B,H,Tp,d). returns last logits, new past"""
        ids = np.asarray(ids)
        B, T = ids.shape
        p0 = 0 if past is None else past[0][0].shape[2]
        x = s.wte[ids] + s.wpe[np.arange(p0, p0 + T)]
        d = x.shape[-1] // s.H
        new = []
        mask = np.triu(np.full((T, T), -1e10, np.float32), 1)
        mask = np.concatenate([np.zeros((T, p0), np.float32), mask], 1)
        for l in range(s.L):
            h = f"h_._{l}/"
            a = s.ln(x, h + "ln_1")
            q = a @ s.P[h + "attn/c_attn/weight"] + s.P[h + "attn/c_attn/bias"][0]
            q, k, v = [z.reshape(B, T, s.H, d).transpose(0, 2, 1, 3) for z in np.split(q, 3, -1)]
            if past is not None:
                pk, pv = past[l]
                k = np.concatenate([np.broadcast_to(pk, (B,) + pk.shape[1:]), k], 2)
                v = np.concatenate([np.broadcast_to(pv, (B,) + pv.shape[1:]), v], 2)
            new.append((k, v))
            w = q @ k.transpose(0, 1, 3, 2) * np.float32(1 / d**0.5) + mask
            w -= w.max(-1, keepdims=True)
            w = np.exp(w)
            w /= w.sum(-1, keepdims=True)
            o = (w @ v).transpose(0, 2, 1, 3).reshape(B, T, -1)
            x = x + o @ s.P[h + "attn/c_proj/weight"] + s.P[h + "attn/c_proj/bias"][0]
            m = s.ln(x, h + "ln_2") @ s.P[h + "mlp/c_fc/weight"] + s.P[h + "mlp/c_fc/bias"][0]
            m = 0.5 * m * (1 + np.tanh(np.float32(0.7978846) * (m + 0.044715 * m * m * m)))
            x = x + m @ s.P[h + "mlp/c_proj/weight"] + s.P[h + "mlp/c_proj/bias"][0]
        return s.ln(x[:, -1], "ln_f") @ s.wte.T, new


def soft(l, T=1.0):
    l = l.astype(np.float64) / T
    l = l - l.max(-1, keepdims=True)
    e = np.exp(l)
    return e / e.sum(-1, keepdims=True)


def sample(m, prompt, n, T, B=1, seed=0, top_p=1.0):
    rng = np.random.default_rng(seed)
    ids = np.array([encode(prompt)])
    lg, past = m(ids)
    lg = np.repeat(lg, B, 0)
    out = [[] for _ in range(B)]
    for _ in range(n):
        if T == 0:
            t = lg.argmax(-1)
        else:
            p = soft(lg, T)
            t = []
            for r in p:
                if top_p < 1:
                    o = np.argsort(-r)
                    c = np.cumsum(r[o])
                    k = np.searchsorted(c, top_p) + 1
                    q = np.zeros_like(r)
                    q[o[:k]] = r[o[:k]]
                    r = q / q.sum()
                t.append(rng.choice(len(r), p=r))
            t = np.array(t)
        for i, x in enumerate(t):
            out[i].append(int(x))
        lg, past = m(t[:, None], past)
    return out
