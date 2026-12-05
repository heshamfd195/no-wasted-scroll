"""Put "sources" (top 5 places to learn more) on reels, in both src/<id>.json and reels.json.

Usage: python3 set_sources.py <reels dir> <sources.json>
The file maps reel id -> [{"title", "by", "kind": video|article|course|paper|docs|book, "url", "why"}].
"""
import json, sys
from pathlib import Path

ROOT = Path(sys.argv[1]).resolve()
new = json.loads(Path(sys.argv[2]).read_text())
index = ROOT / "reels.json"
reels = json.loads(index.read_text())
for r in reels:
    if r["id"] in new:
        r["sources"] = new[r["id"]]
        src = ROOT / "src" / f"{r['id']}.json"
        if src.exists():
            d = json.loads(src.read_text()); d["sources"] = new[r["id"]]
            src.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
        print(f"{r['id']}: {len(new[r['id']])} sources")
missing = set(new) - {r["id"] for r in reels}
if missing: print("not in reels.json:", ", ".join(sorted(missing)))
index.write_text(json.dumps(reels, ensure_ascii=False, indent=1))
