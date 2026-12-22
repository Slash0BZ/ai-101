"""GPT-2 with its insides visible: attention shares, the state after every layer, and logits at every position."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent.parent))
from gpt2 import GPT, D, encode, soft, tb  # noqa: E402

HEADS = {"small": 12, "medium": 16, "large": 20, "xl": 25}


def load(size):
    return GPT(D + f"gpt2-{size}.h5", H=HEADS[size])


def look(m, ids):
    """Returns logits (T, vocab), attention (layer, head, T, T) and states (layer + 1, T, width)."""
    T = len(ids)
    x = m.wte[ids] + m.wpe[np.arange(T)]
    d = x.shape[-1] // m.H
    hide = np.triu(np.full((T, T), -1e10, np.float32), 1)
    shares, states = [], [x]
    for l in range(m.L):
        h = f"h_._{l}/"
        q = m.ln(x, h + "ln_1") @ m.P[h + "attn/c_attn/weight"] + m.P[h + "attn/c_attn/bias"][0]
        q, k, v = [z.reshape(T, m.H, d).transpose(1, 0, 2) for z in np.split(q, 3, -1)]
        w = q @ k.transpose(0, 2, 1) / np.float32(d**0.5) + hide
        w = np.exp(w - w.max(-1, keepdims=True))
        w /= w.sum(-1, keepdims=True)
        shares.append(w)
        x = x + (w @ v).transpose(1, 0, 2).reshape(T, -1) @ m.P[h + "attn/c_proj/weight"] + m.P[h + "attn/c_proj/bias"][0]
        y = m.ln(x, h + "ln_2") @ m.P[h + "mlp/c_fc/weight"] + m.P[h + "mlp/c_fc/bias"][0]
        y = 0.5 * y * (1 + np.tanh(np.float32(0.7978846) * (y + 0.044715 * y * y * y)))
        x = x + y @ m.P[h + "mlp/c_proj/weight"] + m.P[h + "mlp/c_proj/bias"][0]
        states.append(x)
    return m.ln(x, "ln_f") @ m.wte.T, np.array(shares), np.array(states)


def words(ids):
    return [tb(i).decode("utf8", "replace") for i in ids]
