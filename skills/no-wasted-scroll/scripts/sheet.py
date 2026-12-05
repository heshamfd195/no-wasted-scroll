"""Contact sheet of every scene of some reels, drawn as stills, for checking layouts.

Usage: python3 sheet.py <reels dir> <reel id> [...]
then serve the reels dir (python3 -m http.server 8765 --directory <reels dir>) and open
http://localhost:8765/_sheet.html. Delete _sheet.html before publishing: it is not part of the page.
"""
import json, sys
from pathlib import Path

ROOT = Path(sys.argv[1]).resolve()
reels = {r["id"]: r for r in json.loads((ROOT / "reels.json").read_text())}
frames = "".join(f'<iframe src="index.html?still={rid}:{i}#{rid}" title="{rid} {i}"></iframe>'
                 for rid in sys.argv[2:] for i in range(len(reels[rid]["scenes"])))
(ROOT / "_sheet.html").write_text('<!doctype html><style>body{margin:0;background:#000;display:flex;flex-wrap:wrap;gap:4px}'
                                  f'iframe{{width:270px;height:480px;border:0}}</style>{frames}')
print(ROOT / "_sheet.html")
