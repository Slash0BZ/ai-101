"""Turn text into vectors with all-MiniLM-L6-v2."""

import numpy as np, onnxruntime as ort
from pathlib import Path

HERE = Path(__file__).parent
from tokenizers import Tokenizer

R = str(HERE / "models" / "minilm" / "onnx") + "/"
so = ort.SessionOptions()
so.intra_op_num_threads = 1
S = ort.InferenceSession(R + "model.onnx", so)
tk = Tokenizer.from_file(R + "tokenizer.json")


def emb(x):
    e = [tk.encode(t).ids for t in x]
    e = [[z for z in a if z][:256] for a in e]
    L = max(map(len, e))
    i = np.array([a + [0] * (L - len(a)) for a in e])
    m = np.array([[1] * len(a) + [0] * (L - len(a)) for a in e])
    h = S.run(None, {"input_ids": i, "attention_mask": m, "token_type_ids": np.zeros_like(i)})[0]
    v = (h * m[..., None]).sum(1) / m.sum(1, keepdims=True)
    return v / np.linalg.norm(v, axis=1, keepdims=True)


if __name__ == "__main__":
    v = emb(["Can I drop a class late?", "Withdrawal deadlines for courses", "Pizza hours"])
    print(v @ v.T)
