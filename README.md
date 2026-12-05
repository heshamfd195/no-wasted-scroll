<p align="center"><img src="assets/demo-why.gif" width="280" alt="The pitch reel playing: a phone feed whose posts turn into reel cards, a clock showing over two hours a day on social media, and words plus pictures equals a lit bulb"> <img src="assets/demo-llm-basics.gif" width="280" alt="A reel playing: 'How does an LLM work?' - a sketch of 'The cat sat on the' going into an LLM box and a bar chart of likely next words draws itself while subtitles light up word by word"></p>

# no-wasted-scroll

You already scroll every day. This Claude Code skill makes that scroll teach you
something.

Give it any idea, such as *how does GPS work* or *what is a message queue*. It makes a
short series of portrait reels about one minute long, each one deeper than the last. In
each reel, a natural voice explains one idea while a hand-drawn sketch draws itself in
step with the words. You scroll them like a feed, on your computer or your phone.

```
/no-wasted-scroll how does an LLM work?
```

## Why

- **The habit is already there.** On average, people spend about
  [2 hours 21 minutes a day](https://datareportal.com/reports/digital-2025-global-overview-report)
  on social media. This keeps the habit and changes what's in the feed.
- **Words plus pictures stick.** Richard Mayer's
  [multimedia principle](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)
  found that people learn better from words and pictures than from words alone. Every
  reel speaks while it draws.
- **Short, but as deep as you like.** One minute per reel, with a depth number that goes
  from first contact to research level and beyond.
- **Even on a lazy day.** When you don't feel like studying, one more reel still gets
  watched.

**Case study.** On its first day, its author made 18 reels across five topics: how LLMs
work (depth 1 to 5), reinforcement learning, LLM apps in production, humanoid robots,
and how LinkedIn built Kafka.

The player ships with two reels. The first, *Make your scroll count*, is a 70-second
pitch for the whole idea, on the left above. The second, *How does an LLM work?*, is on the right in the GIFs above.

## Features

**Making reels**
- Any idea becomes a **depth ladder**: depth 1 is first contact, and there is no ceiling.
  Each reel names the reels it needs first.
- **Side concepts**: several reels can sit at the same depth on different branches.
- **Fact-checked scripts**: every claim is checked on the web before recording.
- **A natural voice that runs offline**: [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M),
  in 9 languages (see below).
- **Sketches that draw themselves**: each scene's drawing appears as the voice says it,
  drawn with [rough.js](https://roughjs.com/).
- **Top 5 sources per reel**: a mix of videos and articles, each link checked.
- **Parallel**: one agent draws each reel while another finds the sources.
- **Shareable GIFs**: turn any part of a reel into a GIF with `scripts/gif.py`.

**Watching** (one HTML page, no build step)
- A vertical feed that snaps reel by reel. Tap left or right to skip 5 seconds.
- Subtitles that light up word by word, and can be turned off.
- Speed 1×, 1.5× or 2×, remembered between visits.
- **Concepts**: ↑ back one level, ↓ deeper, ← → side concepts at the same depth across
  topics, or just swipe sideways.
- **Sources**, **Ask** (save a question for a future reel), and **Scenes** (jump to any scene).
- Home page with search, and filters for topic, depth, order (newest, related, learning
  path) and new, viewed or revisited.
- Keyboard: space to play or pause, ← → between scenes, `[` `]` side concepts, `b` back,
  `c` subtitles, `s` speed.
- **As a Claude artifact**: questions you save on your phone wait in a **Requested reels**
  queue. The next `/no-wasted-scroll` run on your computer reads that queue and builds
  them first. View counts and voice input work on every device.

## Install

In Claude Code:

```
/plugin marketplace add heshamfd195/no-wasted-scroll
/plugin install no-wasted-scroll@no-wasted-scroll
```

Then run `/no-wasted-scroll:no-wasted-scroll <idea>`, or just say *"make reels on
black holes"*.

**Or as a plain skill**, if you prefer the shorter `/no-wasted-scroll`:

```bash
git clone https://github.com/heshamfd195/no-wasted-scroll
```

```bash
cp -R no-wasted-scroll/skills/no-wasted-scroll ~/.claude/skills/
```

### Requirements

- Python 3.10 to 3.13 for the voice. The first run offers to install it into
  `~/.claude/no-wasted-scroll/` (kokoro-onnx plus a 120 MB model). If you already use
  [voice-on](https://github.com/heshamfd195/voice-on) with Kokoro, that copy is reused.
- `ffmpeg` (or `lame`) to write mp3: `brew install ffmpeg` or `apt install ffmpeg`.
- `node`, to check the drawings.
- Google Chrome or Chromium, only for making GIFs.

## Use it

```
/no-wasted-scroll how does GPS know where I am?
```

Claude asks how deep to go and how many reels to make. It shows the depth ladder, then
writes, fact-checks, records, draws, finds sources and checks every scene. Your reels
land in `reels/` in the current project. To watch them:

```bash
python3 -m http.server 8765 --directory reels
```

Then open http://localhost:8765. To watch on your phone, open the same page on the same
Wi-Fi, or ask Claude to publish it as an artifact.

More things you can say:

| Say | What happens |
|---|---|
| `/no-wasted-scroll black holes` | A new series, starting at depth 1 |
| "the next depth of black holes" | Continues that topic's ladder |
| "a side concept of event horizons" | A reel at the same depth, on another branch |
| "build my saved questions" | Turns the Requested reels queue into reels (artifact only) |
| "make a GIF of the first 20 seconds of black-holes-basics" | `scripts/gif.py` |

## Languages

Set `"lang"` in a reel's script and write it in that language. The voice follows.

| Language | `lang` | Voice |
|---|---|---|
| English (US) | `en-us` | af_heart |
| English (UK) | `en-gb` | bf_emma |
| Spanish | `es` | ef_dora |
| French | `fr-fr` | ff_siwis |
| Hindi | `hi` | hf_alpha |
| Italian | `it` | if_sara |
| Portuguese (Brazil) | `pt-br` | pf_dora |
| Japanese (experimental) | `ja` | jf_alpha |
| Mandarin (experimental) | `cmn` | zf_xiaobei |

Kokoro has more voices per language; set `"voice"` to pick one. The page's buttons are
in English, while headlines, subtitles and drawings follow the script.

## How it works

```
skills/no-wasted-scroll/
  SKILL.md              the steps Claude follows
  reference/            briefs for the drawing and sources agents
  scripts/
    setup_voice.py      installs or finds Kokoro
    make_reel.py        script -> narration mp3 + scene timings + subtitles
    timings.py          timing sheet the drawing agent works from
    check_arts.js       keeps drawings inside the frame and labels apart
    sheet.py            contact sheet of every scene, for a visual check
    set_sources.py      merges the top 5 sources into a reel
    gif.py              any moment range of a reel -> GIF
  player/               copied to reels/ on first run
    index.html          the whole player (HTML, CSS and JS in one file)
    reels.json          every reel: scenes, timings, subtitles, sources
    src/  audio/  arts/ each reel's script, voice and drawings
```

A reel is a JSON script (`src/<id>.json`), an mp3 (`audio/<id>.mp3`) and a drawing file
(`arts/<id>.js`) with one function per scene. The page plays the audio and draws each
scene's sketch at the moment its words are spoken.

## Credits

- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache 2.0) and
  [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) by thewh1teagle (MIT).
- [rough.js](https://roughjs.com/) by Preet Shihn (MIT), for the hand-drawn look.
- Fonts: [Kalam](https://fonts.google.com/specimen/Kalam) and
  [Inter](https://fonts.google.com/specimen/Inter) (SIL Open Font License).

## License

MIT
