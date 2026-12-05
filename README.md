<p align="center"><img src="assets/demo-why.gif" width="280" alt="The pitch reel playing: a phone feed whose posts turn into reel cards, a clock showing over two hours a day on social media, and words plus pictures equals a lit bulb"> <img src="assets/demo-llm-basics.gif" width="280" alt="A reel playing: 'How does an LLM work?' - a sketch of 'The cat sat on the' going into an LLM box and a bar chart of likely next words draws itself while subtitles light up word by word"></p>

# no-wasted-scroll

You already scroll every day. This Claude Code skill makes that scroll teach you
something. Give it any idea, and it makes a series of reels about one minute long,
each one deeper than the last. A natural voice explains while a hand-drawn sketch
draws itself in step with the words.

```
/no-wasted-scroll how does an LLM work?
```

This README takes one reel apart, layer by layer, down to the code that makes it. By the
end you'll know every file in the repo and could rebuild it yourself. To just use it,
jump to [Install](#install).

---

## What you see

Take the second scene of *How does an LLM work?*, captured at four moments in its seven
seconds:

<p align="center"><img src="assets/scene-over-time.png" alt="Four frames of the scene 'It predicts the next word'. First an empty blue box. Then an LLM box and empty bars appear as the voice says 'predicts'. Then 'The cat sat on the' is written into the box. Last, the word 'mat' and a check mark, with bars for mat, sofa and floor."></p>

The box, the bars and the words don't appear at random. Each one shows up at the moment
the voice says it, while the subtitle lights up word by word. That timing is the whole
trick. Every layer below exists to produce it.

## Layer 1: the script

Everything starts as a JSON file, `src/llm-basics.json`. Claude writes it, one object per
scene:

```json
{
  "art": "b_next",
  "num": 1,
  "head": "It predicts the next word",
  "say": "One. An LLM reads your text and predicts the most likely next word. The cat sat on the... mat. That's the whole job."
}
```

- `head` is the headline at the top.
- `say` is what the voice speaks.
- `art` names the drawing function for this scene.
- `num` is the "1 / 6" badge.

Above the scenes, the reel itself has a `topic`, a `depth`, and `needs`, the ids of the
reels to watch first. Those few fields are what build the depth ladder.

Before anything is recorded, the skill lists every factual claim in the script and
checks each one on the web.

## Layer 2: the voice and the clock

`scripts/make_reel.py` reads the script and speaks each scene's `say` with
[Kokoro](https://huggingface.co/hexgrad/Kokoro-82M). Kokoro is an 82-million-parameter
text-to-speech model that runs offline on a laptop.

The script then joins the scenes into one mp3, with a 0.45 s pause between scenes. While
doing that, it writes down when each scene starts and how long it lasts. It also cuts the
narration into subtitle phrases, each timed by its share of the scene's length:

```json
{
 "art": "b_next",
 "start": 10.713,
 "dur": 7.04,
 "captions": [
  {"t": 10.713, "text": "One."},
  {"t": 11.13,  "text": "An LLM reads your text"},
  {"t": 12.486, "text": "and predicts the most likely next word."},
  {"t": 14.728, "text": "The cat sat on the..."},
  {"t": 16.032, "text": "mat."}
 ]
}
```

That goes into `reels.json`, which becomes the reel's clock. The page never guesses where
it is: it reads `audio.currentTime` and looks the time up in this file.

`scripts/timings.py` turns the same data into a plain-text sheet: every phrase and the
second it's spoken, counted from the start of its scene. That sheet is all the drawing
step needs.

## Layer 3: the drawing

Each reel has one drawing file, `arts/<id>.js`, with one function per scene. Here is the
scene above, from `arts/llm-basics.js` (comments added, end trimmed):

```js
b_next(A) {
  A.r(0.4, 90, 570, 900, 140, {stroke: C.sky, d: 0.5});                 // the text box
  A.arrow(0.8, 540, 720, 540, 800, {stroke: C.dim, head: 22});
  box(A, 0.9, 380, 810, 320, 150, "LLM", C.amber, 64, "hachure");       // the LLM
  A.arrow(1.8, 540, 970, 540, 1040, {stroke: C.dim, head: 22});
  [[560, C.mint, "hachure"], [230, C.dim], [120, C.dim]].forEach(([w, col, fs], i) =>
    A.r(2.0 + i * 0.2, 330, 1070 + i * 110, w, 80, {stroke: col, d: 0.4, ...(fs ? {fill: col, fillStyle: fs} : {})}));
  A.t(2.6, 540, 1440, "most likely next word", 40, C.amber);
  A.t(4.0, 120, 660, "The cat sat on the", 54, C.ink, {anchor: "start"}); // said at 4.0 s
  A.t(5.3, 300, 1125, "mat", 52, C.mint, {anchor: "end"});                // said at 5.3 s
  ...
}
```

The first number in every call is **when**, in seconds from the start of the scene. It
comes straight from the timing sheet. "The cat sat on the" is spoken 4.0 s in, so that
text is drawn at 4.0.

The canvas is 1080×1920. Drawings stay inside the middle band (x 70–1010, y 540–1460),
because the headline sits above it and the subtitles and buttons below.
`scripts/check_arts.js` runs every function against a fake canvas. It flags anything
outside that band and any two labels that overlap.

These files are written by a Claude sub-agent, one per reel and all in parallel, from the
brief in `reference/draw-brief.md`. A second agent finds and checks the five sources for
each reel (`reference/sources-brief.md`).

## Layer 4: how a stroke draws itself

`A.r`, `A.arrow` and the rest come from the `Art` builder in `player/index.html`. Each
call draws a shape with [rough.js](https://roughjs.com/), which gives the hand-drawn
wobble, and records it with its `at` time and its draw time `d`. Every shape starts out
hidden.

The page measures every path once. Then it hides each stroke with a dash exactly as long
as the stroke itself:

```js
p.style.strokeDasharray = `${len} ${len}`;
p.style.strokeDashoffset = len;          // fully hidden
```

On every animation frame, it moves each item's offset toward zero (trimmed):

```js
function paint(items, ts) {
  for (const it of items) {
    const q = Math.min(1, Math.max(0, (ts - it.at) / it.d));   // 0 → 1 over d seconds
    for (const s of it.parts) s.p.style.strokeDashoffset = s.len * (1 - q);
  }
}
```

As the offset shrinks, the line seems to be drawn by a pen. Text and fills fade in
instead.

## Layer 5: the player loop

One function runs on every frame while the audio plays (trimmed):

```js
function render(t) {                // t = audio.currentTime
  const i = sceneAt(t);             // which scene owns this second (from reels.json)
  // show scene i's drawing, swap the headline if the scene changed
  paint(scene.items, t - scene.start);   // draw up to "now" inside the scene
  setCap(scene, t);                 // pick the subtitle phrase, light its words
}
```

Because everything is computed from `t`, the page doesn't care how it got there. It works
the same whether you tap to skip 5 seconds, play at 2× (`audio.playbackRate`), or jump to
a scene.

The same function powers two URL modes:
- `?at=<id>:<seconds>` draws any moment without sound. That's how `scripts/gif.py` makes
  the GIFs at the top: headless Chrome, one screenshot per moment, joined by ffmpeg.
- `?still=<id>:<scene>` shows a scene's final frame. `scripts/sheet.py` uses it to lay
  out every scene of a reel for a visual check.

## Layer 6: depth and side concepts

There is no hard-coded list of what comes next. The page works it out from `depth`,
`topic` and `needs`:

```js
back   = the reel this one needs, at a lower depth
deeper = the same-topic reel that needs this one
row    = every reel at the same depth, across all topics
left / right = this reel's neighbours in that row
```

↑ goes back a level, ↓ goes deeper, and ← → (or a sideways swipe) moves to another
branch at the same depth, in any topic. Depth has no ceiling. To add a level, make a reel
whose `needs` points at the deepest one.

## Layer 7: the skill that runs it all

`skills/no-wasted-scroll/SKILL.md` is the recipe Claude follows when you type
`/no-wasted-scroll <idea>`:

```
ask ──► depth ladder ──► scripts ──► fact-check ──► record (Kokoro)
                                                        │
              ┌─────────────────────────────────────────┤
              ▼                                         ▼
   one drawing agent per reel             one sources agent for the batch
              └──────────────► check every still ◄──────┘
                                     │
                                     ▼
                     publish (local, Claude artifact or static)
```

On the first run, it copies `player/` into `reels/` in your project. That copy ships
with the two reels in the GIFs above. After that, every run adds files to that folder.

## Layer 8: the phone queue (optional)

Published as a Claude artifact, the page gets a small database. A question you save on
your phone, in **Requested reels** or under **Ask**, is stored there as `waiting`.

Your phone never builds anything. The next `/no-wasted-scroll` run on your computer reads
the queue, asks whether to build those first, and marks them `made` once they're
published. The question then shows a **Watch** button.

Run locally, the page has no database. The queue hides itself and view counts are kept in
your browser.

---

## The map

```
.claude-plugin/              plugin + marketplace manifests
assets/                      the GIFs and the frame strip in this README
skills/no-wasted-scroll/
  SKILL.md                   layer 7
  reference/                 briefs for the drawing and sources agents (layer 3)
  scripts/
    setup_voice.py           installs or finds Kokoro
    make_reel.py             layer 2: script → mp3, scene clock, subtitles
    timings.py               layer 2: the timing sheet for the drawing agent
    check_arts.js            layer 3: frame and overlap checker
    set_sources.py           merges each reel's top 5 sources
    sheet.py                 layer 5: every scene as a still, for checking
    gif.py                   layer 5: any stretch of a reel → GIF
  player/                    copied to reels/ on first run
    index.html               layers 4 to 8, one file, no build step
    reels.json               every reel: scenes, clock, subtitles, sources
    src/ audio/ arts/        the two sample reels
```

## Install

In Claude Code:

```
/plugin marketplace add heshamfd195/no-wasted-scroll
/plugin install no-wasted-scroll@no-wasted-scroll
```

Then run `/no-wasted-scroll:no-wasted-scroll <idea>`, or just say *"make reels on
black holes"*.

**Or as a plain skill**, for the shorter `/no-wasted-scroll`:

```bash
git clone https://github.com/heshamfd195/no-wasted-scroll
```

```bash
cp -R no-wasted-scroll/skills/no-wasted-scroll ~/.claude/skills/
```

**Needs:**
- Python 3.10 to 3.13, for the voice. The first run offers to install Kokoro into
  `~/.claude/no-wasted-scroll/` (kokoro-onnx plus a 120 MB model). If you already use
  [voice-on](https://github.com/heshamfd195/voice-on) with Kokoro, that copy is reused.
- `ffmpeg` (or `lame`) to write the mp3s.
- `node`, to check the drawings.
- Chrome or Chromium, only for making GIFs.

## Use it

| Say | What happens |
|---|---|
| `/no-wasted-scroll black holes` | A new series, from depth 1 |
| "the next depth of black holes" | Continues that topic's ladder |
| "a side concept of event horizons" | Another branch at the same depth |
| "build my saved questions" | Turns the phone queue into reels (artifact only) |
| "a GIF of the first 20 seconds of black-holes-basics" | Runs `scripts/gif.py` |

To watch the reels:

```bash
python3 -m http.server 8765 --directory reels
```

Then open http://localhost:8765. On a phone on the same Wi-Fi, use your computer's
address, or ask Claude to publish the page as an artifact.

On the page you get:
- subtitles (CC), speed 1×, 1.5× or 2×, and tap left or right to skip 5 s
- **Concepts**, **Sources** (top 5), **Ask** and **Scenes**
- a home page with search and filters for topic, depth, order and viewed
- keys: space, ← →, `[` `]`, `b`, `c` and `s`

## Languages

Set `"lang"` in a script and write it in that language. The voice follows.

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

Set `"voice"` to pick another Kokoro voice. The page's buttons stay in English.

## Why bother

- On average, people spend about
  [2 hours 21 minutes a day](https://datareportal.com/reports/digital-2025-global-overview-report)
  on social media.
- [Richard Mayer's research](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)
  found that people learn better from words and pictures than from words alone.
  Layers 2 to 5 exist to put the two in step.
- **Case study.** On its first day, its author made 18 reels across five topics: how
  LLMs work (depth 1 to 5), reinforcement learning, LLM apps in production, humanoid
  robots, and how LinkedIn built Kafka. On days with no mood to study, one more reel
  still got watched.

## Credits

- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache 2.0) and
  [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) by thewh1teagle (MIT).
- [rough.js](https://roughjs.com/) by Preet Shihn (MIT).
- Fonts: [Kalam](https://fonts.google.com/specimen/Kalam) and
  [Inter](https://fonts.google.com/specimen/Inter) (SIL Open Font License).

## License

MIT
