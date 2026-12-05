"""Record a reel's narration with Kokoro and add the reel to reels.json.

    <voice python> make_reel.py <reels dir>/src/<id>.json

<voice python> is the Python that setup_voice.py prints (it has kokoro-onnx).
Reads the reel's scenes (each with "say"), speaks every scene with one Kokoro voice,
joins them with a short pause, writes <reels dir>/audio/<id>.mp3, and stores each
scene's start and length in <reels dir>/reels.json, so the page draws each scene while
its words are heard. Captions are cut into short phrases timed by their length.

Optional fields in the reel file: "lang" (default "en-us", see LANGS) and "voice"
(default: that language's voice in LANGS). Speed: "speed" (default 1.1).
"""
import json, os, re, shutil, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

sys.path.insert(0, str(Path(__file__).resolve().parent))
from setup_voice import find_models  # noqa: E402

# Kokoro v1.0 languages and a default voice for each.
LANGS = {
    "en-us": "af_heart", "en-gb": "bf_emma", "es": "ef_dora", "fr-fr": "ff_siwis",
    "hi": "hf_alpha", "it": "if_sara", "pt-br": "pf_dora", "ja": "jf_alpha", "cmn": "zf_xiaobei",
}
RATE, GAP, LEAD = 24000, 0.45, 0.3


def phrases(text, n=5, chars=14):
    """Short caption phrases: break at punctuation, then every ~n words
    (or ~chars characters for languages written without spaces)."""
    out = []
    for part in re.split(r"(?<=[.,?!:;。，？！、；：।])\s*", text.strip()):
        if not part:
            continue
        words = part.split()
        if len(words) == 1 and len(part) > chars:          # no spaces: cut by characters
            out += [part[i:i + chars] for i in range(0, len(part), chars)]
            continue
        while words:
            take = words[:n] if len(words) > n + 2 else words
            out.append(" ".join(take))
            words = words[len(take):]
    return out


def to_mp3(wav, mp3):
    if shutil.which("ffmpeg"):
        cmd = ["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-b:a", "64k", str(mp3)]
    elif shutil.which("lame"):
        cmd = ["lame", "--quiet", "-b", "64", wav, str(mp3)]
    else:
        sys.exit("Needs ffmpeg or lame to write mp3 (macOS: brew install ffmpeg; Linux: apt install ffmpeg).")
    subprocess.run(cmd, check=True)


def main(src):
    src = Path(src).resolve()
    root = src.parent.parent                    # <reels dir>/src/<id>.json
    reel = json.loads(src.read_text())
    lang = reel.get("lang", "en-us")
    if lang not in LANGS:
        sys.exit(f"lang {lang!r} is not one of: {', '.join(LANGS)}")
    voice, speed = reel.get("voice") or LANGS[lang], float(reel.get("speed", 1.1))
    model, voices = find_models()
    kokoro = Kokoro(str(model), str(voices))
    pieces, t = [np.zeros(int(LEAD * RATE), np.float32)], LEAD
    for s in reel["scenes"]:
        audio, rate = kokoro.create(s["say"], voice=voice, speed=speed, lang=lang)
        assert rate == RATE
        dur = len(audio) / RATE
        s["start"], s["dur"] = round(t, 3), round(dur, 3)
        caps = phrases(s["say"])
        total = sum(len(c) + 4 for c in caps)
        ct, s["captions"] = t, []
        for c in caps:
            s["captions"].append({"t": round(ct, 3), "text": c})
            ct += dur * (len(c) + 4) / total
        pieces += [audio.astype(np.float32), np.zeros(int(GAP * RATE), np.float32)]
        t += dur + GAP
    reel["length"] = round(t, 2)
    pcm = (np.clip(np.concatenate(pieces), -1, 1) * 32767).astype(np.int16)
    (root / "audio").mkdir(exist_ok=True)
    mp3 = root / "audio" / f"{reel['id']}.mp3"
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        with wave.open(tmp.name, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm.tobytes())
        to_mp3(tmp.name, mp3)
        os.unlink(tmp.name)
    reel["audio"] = f"audio/{reel['id']}.mp3"
    index = root / "reels.json"
    reels = json.loads(index.read_text()) if index.exists() else []
    reels = [r for r in reels if r["id"] != reel["id"]] + [reel]
    index.write_text(json.dumps(reels, ensure_ascii=False, indent=1))
    print(f"{reel['id']}: {len(reel['scenes'])} scenes, {reel['length']} s, {lang}/{voice}, {mp3.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
