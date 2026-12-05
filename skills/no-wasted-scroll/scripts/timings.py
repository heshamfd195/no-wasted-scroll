"""Timing sheets for drawing a reel's scenes.

Usage: python3 timings.py <reels dir> <reel id> [<reel id> ...]
Writes <reels dir>/.work/timings-<id>.txt: each scene's art name, duration, narration and phrase times
(seconds from the scene start), read from reels.json after make_reel.py has recorded the reel.
"""
import json, sys
from pathlib import Path

ROOT = Path(sys.argv[1]).resolve()
reels = {r["id"]: r for r in json.loads((ROOT / "reels.json").read_text())}
out = ROOT / ".work"; out.mkdir(exist_ok=True)
for rid in sys.argv[2:]:
    r = reels[rid]
    lines = [f"Reel {rid} — {r['title']} (depth {r['depth']}). Seconds are relative to each scene's start.\n"]
    for s in r["scenes"]:
        lines.append(f"\nSCENE art='{s['art']}' head='{s['head']}' duration={s['dur']:.1f}s\n  narration: {s['say']}")
        lines += [f"    {c['t'] - s['start']:.1f}s  \"{c['text']}\"" for c in s["captions"]]
    (out / f"timings-{rid}.txt").write_text("\n".join(lines) + "\n")
    print(out / f"timings-{rid}.txt")
