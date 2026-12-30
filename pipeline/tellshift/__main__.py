import argparse
import json
import time
from pathlib import Path

from tellshift import meta
from tellshift.presets import MAP, PRESETS

ROOT = Path(__file__).resolve().parents[2]

parser = argparse.ArgumentParser(prog="tellshift")
parser.add_argument("command", choices=["build", "outline"])
parser.add_argument("--out", type=Path, default=ROOT / "out")
args = parser.parse_args()

start = time.perf_counter()
if args.command == "build":
    from tellshift.export import build_preset

    (args.out / MAP).mkdir(parents=True, exist_ok=True)
    for name in PRESETS:
        data = build_preset(meta.data_dir(), name)
        (args.out / MAP / f"{name}.json").write_text(json.dumps(data))
        print(f"{name}: {len(data['setups'])} setups")
else:
    from tellshift.outline import build_outline

    data = build_outline(meta.data_dir(), MAP)
    (ROOT / "maps").mkdir(exist_ok=True)
    (ROOT / "maps" / f"{MAP}.json").write_text(json.dumps(data))
    print(f"{MAP}: {len(data['rings'])} rings, labels {[l['text'] for l in data['labels']]}; {data['source']}")
print(f"done in {time.perf_counter() - start:.1f}s")
