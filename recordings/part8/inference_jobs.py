"""Questions for the quantization test in lesson 38: the 80 questions of "Choosing a model", without the 20 long calculations."""
import json
from tasks import HERE

jobs = [j for j in json.loads((HERE.parent / "part1/jobs/lesson4.json").read_text()) if not j["id"].startswith("rule")]
(HERE / "jobs/quant.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))
