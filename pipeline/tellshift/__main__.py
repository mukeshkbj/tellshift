import argparse
import json
import time
from pathlib import Path

from tellshift import meta
from tellshift.export import build_preset
from tellshift.presets import MAP, PRESETS

parser = argparse.ArgumentParser(prog="tellshift")
parser.add_argument("command", choices=["build"])
parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[2] / "out")
args = parser.parse_args()

start = time.perf_counter()
(args.out / MAP).mkdir(parents=True, exist_ok=True)
for name in PRESETS:
    data = build_preset(meta.data_dir(), name)
    (args.out / MAP / f"{name}.json").write_text(json.dumps(data, default=list))
    print(f"{name}: {len(data['setups'])} setups")
print(f"built in {time.perf_counter() - start:.1f}s")
