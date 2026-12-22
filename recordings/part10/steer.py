"""Find a direction for a topic inside GPT-2 Large, add it while the model writes, and record the text."""
import json, sys
import torch
from gpt2t import load
torch.set_num_threads(2)
tok, m = load()
TOPICS = {
    "ocean": ["The waves rolled in and the ship sailed across the deep blue ocean.", "Sailors watched the tide, the salt spray and the seagulls over the sea.", "Fish and whales swim beneath the surface of the ocean.", "The boat drifted past the harbor and out to sea.", "Divers explored the coral reef under the water."],
    "wedding": ["The bride walked down the aisle to marry the groom.", "Guests cried at the wedding when the couple exchanged vows.", "She chose a white wedding dress and a bouquet of roses.", "The marriage ceremony ended with a kiss and a dance.", "They got engaged in spring and planned the wedding for June."],
    "anger": ["I am furious. This is outrageous and I hate it.", "He screamed in rage and slammed the door.", "She was so angry that she shouted at everyone.", "This is a disgusting insult and I will not stand for it.", "The furious crowd yelled and threw things."],
}
PLAIN = ["The meeting was moved to the second floor of the building.", "He put the box on the table and opened the window.", "The report lists the numbers for each month of the year.", "She took the bus to work and bought a newspaper.", "The store sells paper, pens and printer ink."]
LAYER = int(sys.argv[1]) if len(sys.argv) > 1 else 18

@torch.no_grad()
def mean(texts):
    v = [m(**tok(t, return_tensors="pt"), output_hidden_states=True).hidden_states[LAYER][0, 1:].mean(0) for t in texts]
    return torch.stack(v).mean(0)

base = mean(PLAIN); add = {"v": None}
def hook(mod, i, o):
    if add["v"] is None: return o
    return (o[0] + add["v"], *o[1:]) if isinstance(o, tuple) else o + add["v"]
m.transformer.h[LAYER - 1].register_forward_hook(hook)
PROMPTS = ["This morning I went to the library to", "My favorite thing about computers is"]
out = {"layer": LAYER, "prompts": PROMPTS, "runs": []}
S = [float(x) for x in sys.argv[2].split(",")]
for topic, texts in TOPICS.items():
    add["v"] = None
    d = mean(texts) - base
    print(topic, "size", round(d.norm().item(), 1), flush=True)
    for p in PROMPTS:
        # One row per strength, so all strengths are written in one batch.
        add["v"] = torch.tensor(S)[:, None, None] * d
        ids = tok(p, return_tensors="pt").input_ids.repeat(len(S), 1)
        for seed in (7, 8, 9):
            torch.manual_seed(seed)
            y = m.generate(ids, attention_mask=torch.ones_like(ids), max_new_tokens=36, do_sample=True, temperature=0.7, top_p=0.9, repetition_penalty=1.15, pad_token_id=50256)
            for s, row in zip(S, y):
                t = tok.decode(row[ids.shape[1]:]).split("<|endoftext|>")[0]
                out["runs"].append({"topic": topic, "prompt": p, "s": s, "seed": seed, "text": t})
                print(f"  {s}: {t!r}", flush=True)
    json.dump(out, open("../out/part10/steer.json", "w"))
