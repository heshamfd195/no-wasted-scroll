"""Make an animated GIF of part of a reel, for a README or a post.

    python3 gif.py <reels dir> <reel id> [--from 0] [--to 20] [--fps 8] [--speed 1.5]
                   [--width 360] [--out <reel id>.gif]

Serves the reels dir, screenshots the reel at each moment with headless Chrome or
Chromium (the page's ?at=<id>:<seconds> mode draws any moment without playing audio),
then joins the frames with ffmpeg. --speed 2 shows 20 s of reel in 10 s of GIF.
Needs Google Chrome or Chromium, and ffmpeg. Standard library only.
"""
import argparse, functools, http.server, shutil, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CHROMES = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
           "/Applications/Chromium.app/Contents/MacOS/Chromium",
           "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]


def chrome():
    for c in CHROMES:
        path = c if Path(c).exists() else shutil.which(c)
        if path:
            return path
    sys.exit("Needs Google Chrome or Chromium.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir"); ap.add_argument("id")
    ap.add_argument("--from", dest="start", type=float, default=0)
    ap.add_argument("--to", dest="end", type=float, default=20)
    ap.add_argument("--fps", type=int, default=8)
    ap.add_argument("--speed", type=float, default=1.5)
    ap.add_argument("--width", type=int, default=360)
    ap.add_argument("--out")
    a = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("Needs ffmpeg (macOS: brew install ffmpeg; Linux: apt install ffmpeg).")
    root, exe = Path(a.dir).resolve(), chrome()
    out = Path(a.out or f"{a.id}.gif").resolve()

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Quiet, directory=str(root))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/index.html"

    step = a.speed / a.fps
    times = [a.start + i * step for i in range(int((a.end - a.start) / step) + 1)]
    with tempfile.TemporaryDirectory() as tmp:
        def shot(i_t):
            i, t = i_t
            subprocess.run([exe, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--mute-audio",
                            f"--user-data-dir={tmp}/profile-{i}", "--window-size=540,960",
                            "--virtual-time-budget=3000", f"--screenshot={tmp}/f{i:04d}.png",
                            f"{base}?at={a.id}:{t:.3f}#{a.id}"], capture_output=True, check=True)
        with ThreadPoolExecutor(6) as pool:
            list(pool.map(shot, enumerate(times)))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(a.fps), "-i", f"{tmp}/f%04d.png",
                        "-vf", f"scale={a.width}:-1:flags=lanczos,split[x][y];[x]palettegen=max_colors=96[p];"
                               "[y][p]paletteuse=dither=bayer:bayer_scale=4", "-loop", "0", str(out)], check=True)
    server.shutdown()
    print(f"{out} ({len(times)} frames, {out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
