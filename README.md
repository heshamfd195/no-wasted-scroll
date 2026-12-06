<h1 align="center">no-wasted-scroll</h1>

<p align="center"><b>Make your scroll count.</b><br>
Any idea → 1-minute reels that explain it, with a voice and sketches that draw themselves.</p>

<p align="center">
<img src="https://img.shields.io/badge/Claude_Code-skill-d97757" alt="Claude Code skill">
<img src="https://img.shields.io/badge/voice-offline-7ee0b0" alt="Offline voice">
<img src="https://img.shields.io/badge/languages-9-7cc6ff" alt="9 languages">
<img src="https://img.shields.io/badge/license-MIT-ffb020" alt="MIT license">
</p>

<p align="center"><img src="assets/demo-why.gif" width="270" alt="The pitch reel: a phone feed whose posts turn into reel cards, a clock showing over two hours a day on social media, and words plus pictures equals a lit bulb">&nbsp;&nbsp;<img src="assets/demo-llm-basics.gif" width="270" alt="The reel 'How does an LLM work?': 'The cat sat on the' goes into an LLM box and a chart of likely next words draws itself while the subtitles light up word by word"></p>

```
/no-wasted-scroll how does an LLM work?
```

## ⏱️ Why

| | |
|:-:|---|
| **2 h 21 min** | a day on social media, on average ([DataReportal 2025](https://datareportal.com/reports/digital-2025-global-overview-report)) |
| **words + pictures** | people learn better from both than from words alone ([Mayer](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)) |
| **18 reels, day one** | made by the author on the first day, across 5 topics, from LLMs to Kafka |

Same habit, different feed.

## 🎬 From idea to reel

<p align="center"><img src="assets/pipeline.png" alt="Idea, then a fact-checked script, then a Kokoro voice that runs offline, then drawings timed to the words, then a reel to scroll. The top 5 sources are found in parallel."></p>

You ask. Claude writes the script, checks the facts, records the voice and draws every
scene, with sub-agents working in parallel.

## 🪜 Depth and side

<p align="center"><img src="assets/depth-and-side-abc.gif" alt="A map of reels. Columns are topics A, B and C; rows are depth 1 to 5, then no ceiling. A you marker goes deeper from A1 to A3, sideways to a side idea at the same depth and on to B3, back up to B2, sideways to C2, and down to a dashed card: not made yet, ask for it."></p>

Every reel has a **depth** number. Depth 1 is first contact, and every level after it
builds on the one before. Each reel can take you three ways:

| | Move | What you get |
|:-:|---|---|
| ↓ | **Deeper** | The next level of the same topic |
| ← → | **Side** | Another idea at the **same** depth, in this topic or any other |
| ↑ | **Back** | One level out, to what this reel builds on |

There's **no ceiling**. Every reel ends with three suggested next reels: one level
**deeper**, a **side** idea at the same depth, and a **new concept** the reel named but
didn't explain. Tap Request and it becomes the next reel. On the page, tap the depth badge
or swipe sideways to move.

## 🗂️ Category, domain, topic

Reels sort into three levels, so a growing library stays easy to browse:

| Level | Example | What it is |
|---|---|---|
| **Category** | Tech, Science | The broad field |
| **Domain** | LLMs, Robotics, System design | One area inside it. A reel has one or two: *LLM system design* is in LLMs and System design |
| **Topic** | How LLMs work | One depth ladder inside a domain, depth 1 and up |

Claude picks them for every new reel and reuses the names you already have. The menu
filters by category and domain, and the graph shows which domains lead into which.

## 🔍 Inside one reel

<p align="center"><img src="assets/scene-over-time.png" alt="Four frames of one scene: each box, bar and word appears at the moment the voice says it"></p>

Each line is drawn **at the second it is spoken**:

| | File | Holds |
|:-:|---|---|
| ✍️ | `src/<id>.json` | the script, scene by scene |
| 🔊 | `audio/<id>.mp3` | the voice, plus the time each scene starts |
| ✏️ | `arts/<id>.js` | one drawing per scene, every shape tagged with its second |

<details>
<summary><b>The full teardown, for builders</b></summary>

**1. Script.** Each reel's `src/<id>.json` says where it sits and what comes next:

```js
{"id": "llm-basics", "topic": "How LLMs work", "category": "Tech", "domains": ["LLMs"],
 "depth": 1, "needs": [], "related": ["llm-key-ideas"],
 "suggest": [{"kind": "deeper", "q": "How is an LLM trained, from raw text to chatbot?"}, ...]}
```

Then one JSON object per scene:

```json
{"art": "b_next", "num": 1, "head": "It predicts the next word",
 "say": "One. An LLM reads your text and predicts the most likely next word. The cat sat on the... mat. That's the whole job."}
```

**2. Voice and clock.** `make_reel.py` speaks each `say` with
[Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) and joins the scenes into one mp3. It
writes each scene's `start` and `dur` into `reels.json`, along with timed subtitle
phrases (`{"t": 14.728, "text": "The cat sat on the..."}`). `timings.py` prints the same
data as a sheet for the drawing step.

**3. Drawing.** In `arts/<id>.js`, the first number of every call is the second it
appears:

```js
A.t(4.0, 120, 660, "The cat sat on the", 54, C.ink);   // spoken 4.0 s into the scene
A.t(5.3, 300, 1125, "mat", 52, C.mint);                 // spoken at 5.3 s
```

Shapes are drawn with [rough.js](https://roughjs.com/). `check_arts.js` keeps every
shape inside the 1080×1920 frame's middle band and flags labels that overlap. One
sub-agent draws each reel (`reference/draw-brief.md`), and another finds the sources
(`reference/sources-brief.md`).

**4. The pen effect.** Each stroke is hidden behind a dash as long as itself
(`strokeDashoffset = length`). The offset then shrinks to 0 over the shape's draw time.

**5. Player loop.** Every frame calls `render(audio.currentTime)`. That picks the scene,
paints up to "now" and lights the subtitle words. Skipping, 2× speed and jumping all
just work. `?at=<id>:<seconds>` renders any moment, which is how `gif.py` makes GIFs.
`?still=<id>:<scene>` shows a scene's final frame, for `sheet.py`.

**6. Depth and the graph.** Nothing is hard-coded. Back, deeper and side are computed
from each reel's `depth`, `topic` and `needs`; the graph lays out domains, topics and
depth from the same fields, with `needs` as arrows and `related` as dashed lines.

**7. Phone queue.** Published as a Claude artifact, the page has a small database.
Questions and requested suggestions saved on your phone wait there until the next
`/no-wasted-scroll` run on your computer builds them. View counts and watch time live
there too, so Statistics is the same on every device. Run locally, they stay in the browser.

```
skills/no-wasted-scroll/
  SKILL.md        the recipe Claude follows
  reference/      briefs for the drawing and sources agents
  scripts/        setup_voice · make_reel · timings · check_arts · set_sources · sheet · gif
  player/         index.html (one file, no build) + reels.json + src/ audio/ arts/
assets/make/      the pages these README pictures are rendered from
```
</details>

## 🚀 Install

```
/plugin marketplace add heshamfd195/no-wasted-scroll
/plugin install no-wasted-scroll@no-wasted-scroll
```

Then say *"make reels on black holes"*, or run `/no-wasted-scroll:no-wasted-scroll black holes`.

<details>
<summary>Plain skill install (shorter <code>/no-wasted-scroll</code>) and requirements</summary>

```bash
git clone https://github.com/heshamfd195/no-wasted-scroll
```

```bash
cp -R no-wasted-scroll/skills/no-wasted-scroll ~/.claude/skills/
```

- **Python 3.10–3.13** for the voice. The first run offers to install Kokoro (120 MB) into
  `~/.claude/no-wasted-scroll/`, or reuses [voice-on](https://github.com/heshamfd195/voice-on)'s copy.
- **ffmpeg** (or lame) for the mp3s, and **node** to check the drawings.
- **Chrome or Chromium**, only for making GIFs.
</details>

## 📱 Watch

```bash
python3 -m http.server 8765 --directory reels
```

Open http://localhost:8765, or ask Claude to publish the page as an artifact for your
phone.

The menu has three tabs:

| Tab | |
|---|---|
| 🎞️ **Reels** | Search, then filter by category, domain, depth and new or viewed. Order by newest, related or learning path |
| 🕸️ **Graph** | Every reel on one map: domains across, depth down. Arrows show what builds on what, dashed lines what's related. Tap a reel or a domain to see where it leads |
| ⏱️ **Statistics** | Watch time by day, hour, domain and reel, plus a timeline of what you watched when. Only time with the voice playing counts |

Inside a reel:

| | |
|---|---|
| ⬅️ | **Menu** takes you back to where you came from, at the reel you left |
| 🎚️ | 1× · 1.5× · 2× speed, subtitles on or off, tap a side to skip 5 s |
| 🧭 | Concepts: ↑ back, ← → side, ↓ deeper |
| 📚 | Top 5 sources for every reel, checked |
| 💬 | Ask: save a question, and it becomes a future reel |
| 💡 | At the end: three suggested next reels to request in one tap |

## 🌍 Languages

🇺🇸 🇬🇧 🇪🇸 🇫🇷 🇮🇳 🇮🇹 🇧🇷 · 🇯🇵 🇨🇳 *(experimental)*

Set `"lang"` in a script (`en-us`, `en-gb`, `es`, `fr-fr`, `hi`, `it`, `pt-br`, `ja`,
`cmn`) and write it in that language. The voice follows.

## 🙏 Credits

[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) ·
[kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT) ·
[rough.js](https://roughjs.com/) (MIT) · Kalam and Inter fonts (OFL)

MIT licensed. Make your scroll count.
