"""Turn a GGUF file into a folder that transformers can train and run.

Usage: python convert.py gemma3-270m.gguf OUT_DIR. The file must be in recordings/models.
"""
import copy
import sys
from pathlib import Path

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODELS = Path(__file__).resolve().parents[1] / "models"
name, out = sys.argv[1:]
tokenizer = AutoTokenizer.from_pretrained(MODELS, gguf_file=name)
source = AutoModelForCausalLM.from_pretrained(MODELS, gguf_file=name, dtype=torch.bfloat16)
config = copy.deepcopy(source.config)
if hasattr(config, "quantization_config"):
    del config.quantization_config
model = AutoModelForCausalLM.from_config(config).to(torch.bfloat16)
model.load_state_dict(source.state_dict())
model.save_pretrained(out)
tokenizer.save_pretrained(out)
