"""Shared pieces for training Gemma 3 270M on a laptop processor: loading, LoRA, generation."""
import math

import torch
import torch.nn as nn
from transformers import AutoModelForCausalLM, AutoTokenizer

TARGETS = ("q_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj")


class Lora(nn.Module):
    """A frozen layer plus a small trainable detour: x -> A -> B."""

    def __init__(self, base, rank, scale=2.0):
        super().__init__()
        self.base = base
        self.a = nn.Parameter(torch.randn(rank, base.in_features) / math.sqrt(base.in_features))
        self.b = nn.Parameter(torch.zeros(base.out_features, rank))
        self.scale = scale

    def forward(self, x):
        delta = (x.to(self.a.dtype) @ self.a.T) @ self.b.T
        return self.base(x) + (self.scale * delta).to(x.dtype)


def load(path):
    tok = AutoTokenizer.from_pretrained(path)
    tok.padding_side = "left"
    model = AutoModelForCausalLM.from_pretrained(path, dtype=torch.bfloat16)
    model.requires_grad_(False)
    # A flat input is about five times faster here than the batched multiply that PyTorch picks on its own.
    head = model.lm_head
    head.forward = lambda x: nn.functional.linear(x.flatten(0, -2), head.weight).view(*x.shape[:-1], -1)
    return tok, model


def add_lora(model, rank, seed=0):
    torch.manual_seed(seed)
    for layer in model.model.layers:
        for block in (layer.self_attn, layer.mlp):
            for name in TARGETS:
                if hasattr(block, name):
                    setattr(block, name, Lora(getattr(block, name), rank))
    return [p for p in model.parameters() if p.requires_grad]


def chat(prompt):
    return f"<bos><start_of_turn>user\n{prompt}<end_of_turn>\n<start_of_turn>model\n"


@torch.no_grad()
def generate(tok, model, prompts, max_new=12, temperature=0.0, batch=40):
    """Answer every prompt. At a temperature above zero, draw from the 100 most likely tokens."""
    out = []
    for i in range(0, len(prompts), batch):
        enc = tok([chat(p) for p in prompts[i : i + batch]], return_tensors="pt", padding=True, add_special_tokens=False)
        mask, feed, past = enc.attention_mask, enc.input_ids, None
        place = (mask.cumsum(1) - 1).clamp(min=0)
        done, rows = torch.zeros(len(feed), dtype=torch.bool), []
        for _ in range(max_new):
            o = model(input_ids=feed, attention_mask=mask, position_ids=place, past_key_values=past, use_cache=True, logits_to_keep=1)
            logits, past = o.logits[:, -1].float(), o.past_key_values
            if temperature:
                top, ids = logits.topk(100)
                new = ids.gather(1, torch.multinomial((top / temperature).softmax(-1), 1))[:, 0]
            else:
                new = logits.argmax(-1)
            new[done] = 0
            done |= (new == 106) | (new == 1)
            rows.append(new)
            if done.all():
                break
            feed, place = new[:, None], place[:, -1:] + 1
            mask = torch.cat([mask, torch.ones(len(feed), 1, dtype=mask.dtype)], 1)
        out += [t.strip() for t in tok.batch_decode(torch.stack(rows, 1), skip_special_tokens=True)]
    return out


def answer_logprobs(tok, model, prompts, answers):
    """Log probability of every answer token. Scores only the answer positions, which keeps it fast."""
    p_ids = [tok(chat(p), add_special_tokens=False).input_ids for p in prompts]
    a_ids = [tok(a + "<end_of_turn>", add_special_tokens=False).input_ids for a in answers]
    longest_p, longest_a = max(map(len, p_ids)), max(map(len, a_ids))
    rows, mask, target, keep = [], [], [], []
    for p, a in zip(p_ids, a_ids):
        left, right = longest_p - len(p), longest_a - len(a)
        rows.append([0] * left + p + a + [0] * right)
        mask.append([0] * left + [1] * (len(p) + len(a)) + [0] * right)
        target.append(a + [0] * right)
        keep.append([1.0] * len(a) + [0.0] * right)
    ids, mask = torch.tensor(rows), torch.tensor(mask)
    hidden = model.model(input_ids=ids, attention_mask=mask, use_cache=False).last_hidden_state
    target, keep = torch.tensor(target), torch.tensor(keep)
    logits = model.lm_head(hidden[:, longest_p - 1 : -1].flatten(0, 1)).float()
    return -nn.functional.cross_entropy(logits, target.flatten(), reduction="none").view(target.shape) * keep, keep


def tune(tok, model, params, pairs, steps, lr, batch=16, seed=0, log=None):
    """Supervised fine-tuning on (prompt, answer) pairs."""
    gen = torch.Generator().manual_seed(seed)
    opt = torch.optim.AdamW(params, lr=lr, weight_decay=0.0)
    order = []
    for step in range(steps):
        if len(order) < batch:
            order += torch.randperm(len(pairs), generator=gen).tolist()
        pick, order = [pairs[i] for i in order[:batch]], order[batch:]
        for g in opt.param_groups:
            g["lr"] = lr * min(1, (step + 1) / 5) * (1 - step / steps)
        lp, keep = answer_logprobs(tok, model, [p for p, _ in pick], [a for _, a in pick])
        loss = -(lp.sum() / keep.sum())
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(params, 1.0)
        opt.step()
        if log is not None:
            log.append(round(loss.item(), 4))
