"""Keep the practice messages whose blind label matches the topic they were written for."""
import json
import sys
from collections import Counter

from tasks import HERE

labels = json.loads(open(sys.argv[1]).read())
kept, dropped = [], []
for key, record in labels.items():
    group, _, text = key.split("|", 2)
    label = record["text"][0].strip().strip(".*")
    (kept if label == group else dropped).append((text, group, label))
(HERE / "data/messages.json").write_text(json.dumps([k[:2] for k in kept], ensure_ascii=False, indent=0))
print(len(labels), "written,", len(kept), "kept", Counter(k[1] for k in kept))
print("dropped, for example:", dropped[:12])
