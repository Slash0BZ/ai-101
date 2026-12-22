"""Gemma 3 1B in PyTorch, read from Google's public checkpoints, so that the base model and the tuned model can be compared.

Usage: python gemma3.py pt|it jobs/base.json ../out/part2/base-pt.json
"""

import json, sys
from pathlib import Path

import numpy as np
import sentencepiece as spm
import tensorstore as ts
import torch
import torch.nn.functional as F

MODELS = Path(__file__).parent.parent / "models"
LAYERS, WIDTH, HEADS, HEAD, WINDOW = 26, 1152, 4, 256, 512
tok = spm.SentencePieceProcessor(str(MODELS / "gemma3-tokenizer.model"))


def read(name):
    base = {"driver": "ocdbt", "base": (MODELS / name).resolve().as_uri() + "/"}
    keys = [k.decode()[: -len("/.zarray")] for k in ts.KvStore.open(base).result().list().result() if k.endswith(b"/.zarray")]
    get = lambda k: ts.open({"driver": "zarr", "kvstore": {**base, "path": k + "/"}}).result().read().result()
    return {k.replace("transformer/", ""): torch.tensor(np.asarray(get(k)).astype(np.float32)) for k in keys}


def norm(x, scale):
    return x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + 1e-6) * (1 + scale)


def rope(x, pos, base):
    f = base ** (-torch.arange(0, HEAD, 2) / HEAD)
    a = pos[:, None] * f
    c, s = a.cos(), a.sin()
    u, v = x.chunk(2, -1)
    return torch.cat([u * c - v * s, v * c + u * s], -1)


class Gemma:
    def __init__(self, name):
        self.p = read(name)

    @torch.no_grad()
    def __call__(self, ids, past):
        n0 = past[0][0].shape[1] if past else 0
        pos = torch.arange(n0, n0 + len(ids)).float()
        x = self.p["embedder.input_embedding"][ids] * WIDTH**0.5
        new = []
        for l in range(LAYERS):
            g = lambda k: self.p[f"layer_{l}/{k}"]
            base = 1e6 if l % 6 == 5 else 1e4
            y = norm(x, g("pre_attention_norm.scale"))
            q = torch.einsum("td,hdk->htk", y, g("attn/q_einsum.w"))
            k, v = torch.einsum("td,chdk->chtk", y, g("attn/kv_einsum.w"))
            q = rope(norm(q, g("attn/_query_norm.scale")), pos, base)
            k = rope(norm(k, g("attn/_key_norm.scale")), pos, base)
            if past:
                k, v = torch.cat([past[l][0], k], 1), torch.cat([past[l][1], v], 1)
            new.append((k, v))
            mask = torch.ones(len(ids), k.shape[1], dtype=torch.bool).tril(n0)
            a = F.scaled_dot_product_attention(q, k.expand(HEADS, -1, -1), v.expand(HEADS, -1, -1), attn_mask=mask)
            a = torch.einsum("htk,hkd->td", a, g("attn/attn_vec_einsum.w"))
            x = x + norm(a, g("post_attention_norm.scale"))
            y = norm(x, g("pre_ffw_norm.scale"))
            gate, up = torch.einsum("td,chd->cth", y, g("mlp/gating_einsum.w"))
            y = (F.gelu(gate, approximate="tanh") * up) @ g("mlp/linear.w")
            x = x + norm(y, g("post_ffw_norm.scale"))
        return norm(x[-1], self.p["final_norm.scale"]) @ self.p["embedder.input_embedding"].T, new

    def write(self, ids, n, temp, seed):
        """The prompt must stay under 512 tokens in all, because the sliding window is left out."""
        g, out, past = torch.Generator().manual_seed(seed), [], None
        for _ in range(n):
            lg, past = self(torch.tensor(ids), past)
            t = int(lg.argmax()) if temp == 0 else int(torch.multinomial(F.softmax(lg / temp, -1), 1, generator=g))
            if t in (1, 106):  # end of text, end of turn
                break
            out.append(t)
            ids = [t]
        return tok.decode(out)


if __name__ == "__main__":
    kind, jobs, target = sys.argv[1:]
    m = Gemma(f"gemma3-1b-{kind}")
    res = {}
    for j in json.load(open(jobs)):
        ids = [2] + tok.encode(j["q"])
        if kind == "it":  # 105 and 106 mark the start and end of a turn
            ids = [2, 105] + tok.encode("user\n" + j["q"]) + [106] + tok.encode("\n") + [105] + tok.encode("model\n")
        res[j["id"]] = [m.write(ids, j.get("max", 70), j.get("t", 0.7), s) for s in range(j.get("n", 2))]
        print(kind, j["id"], res[j["id"]], flush=True)
        json.dump(res, open(target, "w"), ensure_ascii=False, indent=1)
