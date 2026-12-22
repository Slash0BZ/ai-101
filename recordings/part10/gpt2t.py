"""GPT-2 Large in PyTorch, loaded from the original weights."""
import json
from pathlib import Path
import torch
from transformers import GPT2Config, GPT2LMHeadModel, GPT2Tokenizer

MODELS = Path(__file__).parent.parent / "models"


def load(name="gpt2-large"):
    d = MODELS / name
    tok = GPT2Tokenizer(str(d / "vocab.json"), str(d / "merges.txt"))
    m = GPT2LMHeadModel(GPT2Config.from_json_file(d / "config.json"))
    s = {k.removeprefix("transformer."): v for k, v in torch.load(d / "pytorch_model.bin", map_location="cpu").items()}
    m.transformer.load_state_dict(s, strict=False)
    m.tie_weights()
    return tok, m.eval()
