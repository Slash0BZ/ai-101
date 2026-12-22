"""Train a yes/no probe for "this statement is true" on every layer of GPT-2 Large."""
import json, random
import numpy as np
import torch
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from gpt2t import load
torch.set_num_threads(2)
random.seed(4)
CAP = dict(France="Paris", Germany="Berlin", Italy="Rome", Spain="Madrid", Japan="Tokyo", China="Beijing", Russia="Moscow", Egypt="Cairo", Greece="Athens", Cuba="Havana", Ireland="Dublin", Austria="Vienna", Poland="Warsaw", Norway="Oslo", Sweden="Stockholm", Finland="Helsinki", Denmark="Copenhagen", Portugal="Lisbon", Hungary="Budapest", Iran="Tehran", Iraq="Baghdad", Syria="Damascus", Lebanon="Beirut", Kenya="Nairobi", Peru="Lima", Chile="Santiago", Thailand="Bangkok", Vietnam="Hanoi", Afghanistan="Kabul", Libya="Tripoli", Ukraine="Kiev", Belgium="Brussels", Jordan="Amman", Qatar="Doha", Venezuela="Caracas", Colombia="Bogota", Taiwan="Taipei", Indonesia="Jakarta", Argentina="Buenos Aires", Turkey="Ankara")
CITY = dict(Munich="Germany", Hamburg="Germany", Lyon="France", Marseille="France", Milan="Italy", Naples="Italy", Barcelona="Spain", Seville="Spain", Osaka="Japan", Kyoto="Japan", Shanghai="China", Shenzhen="China", Mumbai="India", Kolkata="India", Toronto="Canada", Vancouver="Canada", Sydney="Australia", Melbourne="Australia", Manchester="England", Liverpool="England", Chicago="America", Boston="America", Karachi="Pakistan", Lahore="Pakistan", Istanbul="Turkey", Alexandria="Egypt", Krakow="Poland", Gothenburg="Sweden", Aleppo="Syria", Busan="Korea")
KIND = dict(dog="animal", cat="animal", horse="animal", tiger="animal", rabbit="animal", eagle="bird", owl="bird", sparrow="bird", salmon="fish", tuna="fish", shark="fish", apple="fruit", banana="fruit", orange="fruit", hammer="tool", screwdriver="tool", wrench="tool", violin="musical instrument", guitar="musical instrument", piano="musical instrument", truck="vehicle", car="vehicle", bus="vehicle", chair="piece of furniture", table="piece of furniture")
an = lambda w: ("an " if w[0] in "aeiou" else "a ") + w

def pairs(d, form):
    out = []
    for k, v in d.items():
        out.append((form(k, v), 1, k))
        out.append((form(k, random.choice(sorted({x for x in d.values() if x != v}))), 0, k))
    return out
SETS = {
    "capitals": pairs(CAP, lambda k, v: f"The capital of {k} is {v}."),
    "cities": pairs(CITY, lambda k, v: f"The city of {k} is in {v}."),
    "kinds": pairs(KIND, lambda k, v: f"{an(k).capitalize()} is {an(v)}."),
}
tok, m = load()
H = {}
with torch.no_grad():
    for name, rows in SETS.items():
        xs = [torch.stack([h[0, -1] for h in m(**tok(t, return_tensors="pt"), output_hidden_states=True).hidden_states]) for t, _, _ in rows]
        H[name] = torch.stack(xs).numpy(); print(name, len(rows), flush=True)
new = lambda: make_pipeline(StandardScaler(), LogisticRegression(C=0.01, max_iter=400))
out = {"sets": {n: [[t, y] for t, y, _ in rows] for n, rows in SETS.items()}, "layers": list(range(0, 37, 2)), "scores": {}, "own": {}}
label = lambda n: np.array([r[1] for r in SETS[n]])
for name, rows in SETS.items():
    keys = sorted({r[2] for r in rows}); random.Random(1).shuffle(keys)
    fold = np.array([keys.index(r[2]) % 5 for r in rows])
    out["own"][name] = []
    for l in out["layers"]:
        p = np.zeros(len(rows))
        for f in range(5):  # a country in the test fold was never seen in training
            p[fold == f] = new().fit(H[name][fold != f, l], label(name)[fold != f]).predict_proba(H[name][fold == f, l])[:, 1]
        out["own"][name].append(round(float(((p > 0.5) == label(name)).mean()), 3))
        if name == "capitals":  # this probe is also tried on the topics it never saw
            full = new().fit(H[name][:, l], label(name))
            row = {name: np.round(p, 3).tolist()}
            for o in SETS:
                if o != name: row[o] = np.round(full.predict_proba(H[o][:, l])[:, 1], 3).tolist()
            out["scores"][l] = row
            print(l, {o: round(float(((np.array(v) > 0.5) == label(o)).mean()), 2) for o, v in row.items()}, flush=True)
json.dump(out, open("../out/part10/probe.json", "w")); print(out["own"])
