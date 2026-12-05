"""Install the Kokoro voice that narrates the reels, or find one that is already installed.

    python3 setup_voice.py          install if needed, then print the Python to record with
    python3 setup_voice.py --check  print that Python if Kokoro is ready, else exit 1

Kokoro (https://huggingface.co/hexgrad/Kokoro-82M) runs offline. This makes a Python
environment in ~/.claude/no-wasted-scroll/venv, installs kokoro-onnx and downloads the
model (about 120 MB) into ~/.claude/no-wasted-scroll/models. If the voice-on plugin
already installed Kokoro, that copy is used instead and nothing is downloaded.
Standard library only, so it runs with any python3.
"""
import os, shutil, subprocess, sys, urllib.request
from pathlib import Path

HOME = Path.home() / ".claude"
DATA = HOME / "no-wasted-scroll"
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.int8.onnx": 92361271, "voices-v1.0.bin": 28214398}
# Where an existing Kokoro may live: ours, then the voice-on plugin's.
PLACES = [DATA, HOME / "voice-on", HOME / "voice"]


def _python(place):
    return place / "venv" / "bin" / "python"


def _has_models(place):
    return all((place / "models" / n).exists() for n in FILES)


def find_models():
    """(model, voices) paths of the first complete Kokoro install; NWS_MODELS overrides."""
    if os.environ.get("NWS_MODELS"):
        m = Path(os.environ["NWS_MODELS"])
        return m / "kokoro-v1.0.int8.onnx", m / "voices-v1.0.bin"
    for p in PLACES:
        if _has_models(p):
            return p / "models" / "kokoro-v1.0.int8.onnx", p / "models" / "voices-v1.0.bin"
    sys.exit("Kokoro is not installed. Run: python3 setup_voice.py")


def ready():
    for p in PLACES:
        py = _python(p)
        if py.exists() and _has_models(p) and subprocess.run(
                [str(py), "-c", "import kokoro_onnx, numpy"], capture_output=True).returncode == 0:
            return py
    return None


def download(url, dest, size):
    part = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(url) as r, open(part, "wb") as f:
        shutil.copyfileobj(r, f, 1 << 20)
    if part.stat().st_size != size:
        part.unlink()
        sys.exit(f"{dest.name} did not download completely; run this again.")
    part.replace(dest)


def base_python():
    """A Python 3.10 to 3.13 for the venv (kokoro-onnx needs one of those)."""
    for name in ("python3.12", "python3.11", "python3.13", "python3.10", "python3"):
        exe = shutil.which(name)
        if exe:
            v = subprocess.run([exe, "-c", "import sys;print(sys.version_info[:2])"],
                               capture_output=True, text=True).stdout.strip()
            if v in ("(3, 10)", "(3, 11)", "(3, 12)", "(3, 13)"):
                return exe
    return None


def install():
    (DATA / "models").mkdir(parents=True, exist_ok=True)
    venv = DATA / "venv"
    if not _python(DATA).exists():
        py, uv = base_python(), shutil.which("uv")
        print(f"Making a Python environment in {venv} ...", file=sys.stderr, flush=True)
        if py:
            subprocess.run([py, "-m", "venv", str(venv)], check=True)
        elif uv:
            subprocess.run([uv, "venv", "--python", "3.12", "--seed", str(venv)], check=True)
        else:
            sys.exit("Kokoro needs Python 3.10 to 3.13 (or uv). Install one, then run this again.")
    print("Installing kokoro-onnx (a few minutes the first time) ...", file=sys.stderr, flush=True)
    pip = [str(_python(DATA)), "-m", "pip", "install", "--quiet"]
    subprocess.run(pip + ["--upgrade", "pip"], check=True)
    subprocess.run(pip + ["kokoro-onnx>=0.4", "numpy"], check=True)
    for name, size in FILES.items():
        dest = DATA / "models" / name
        if not (dest.exists() and dest.stat().st_size == size):
            print(f"Downloading {name} ({size // 1000000} MB) ...", file=sys.stderr, flush=True)
            download(RELEASE + name, dest, size)


if __name__ == "__main__":
    py = ready()
    if py is None and "--check" in sys.argv:
        sys.exit(1)
    if py is None:
        install()
        py = ready()
        if py is None:
            sys.exit("Kokoro did not install cleanly; see the messages above.")
    print(py)
