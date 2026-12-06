---
name: no-wasted-scroll
description: Turn any idea into a ladder of 1-minute portrait explainer reels - a natural offline voice (Kokoro), hand-drawn sketches that draw themselves in step with it, rising depth, prerequisites, side concepts and the top 5 sources per reel - on a page you scroll like a feed. Use when the user types /no-wasted-scroll <idea>, or says "make reels on X", "explain X as reels", "a reel series about X", "the next depth of X", or "turn my saved questions into reels".
---

# No Wasted Scroll

One run turns an idea into a short series of reels, each one deeper than the last. A reel
is 60 to 90 seconds: a voice explains one idea while a sketch draws itself, with subtitles,
a depth number and five sources to go further. Keep what you tell the user short.

Paths below: `$SKILL` is this skill's folder (the directory this file is in). `$REELS` is
the user's reels folder, found in this order: a folder the user names; `reels` in
`~/.claude/no-wasted-scroll/config.json`; otherwise `reels/` in the current project.

The config file keeps every run on one page, from any project:

```json
{"reels": "/abs/path/to/reels",
 "artifact": {"slug": "<uuid>", "title": "No Wasted Scroll", "read": "public"}}
```

`artifact` is where step 7 republishes, so the phone link never changes. Both keys are
optional.

## 0. First run: set up

- If `$REELS/reels.json` does not exist, copy the player: `cp -R "$SKILL/player" "$REELS"`.
  It comes with two sample reels (`nws-why`, why this exists, and `llm-basics`). With no
  config file, offer once to save `$REELS` there so other projects use the same folder.
- If `$REELS/index.html` is older than `$SKILL/player/index.html`, copy the newer player
  over it (the player is one file; reels.json, src, audio and arts stay).
- Voice: `python3 "$SKILL/scripts/setup_voice.py" --check` prints the Python to record
  with. If it exits 1, tell the user Kokoro needs a one-time install (about 120 MB) and,
  with their yes, run `python3 "$SKILL/scripts/setup_voice.py"`. Call that Python `$VPY`.
- Also needed: `ffmpeg` (or `lame`) for mp3, and `node` for the drawing checker. Say what
  is missing and how to install it; don't install system packages yourself.

## 1. Check saved questions, then ask what to make

If the page runs as a Claude artifact (the config's `artifact`, see step 7) it has a database: questions the user
saved on the page (the **Requested reels** box on home, or Ask inside a reel) wait in
collection `questions` (`text`, `at`, `status` waiting|made, `reel` asked on, "" for a new
idea; `kind` deeper|side|new when it was one of a reel's suggestions: deeper is the next
depth of that reel's topic with `needs` [reel], side is the same depth with `related`
[reel], new is a concept that reel named, at the depth it needs, also `related` [reel]). Read them first with `db_list` (the artifacts server's db tools; load them with
ToolSearch if they are deferred), say how many are waiting, and ask in
one AskUserQuestion: "Build the waiting questions first?" · "Pick some" · "Only my new
idea". Say what this run targets and what stays waiting. Locally there is no queue: skip this.

With no idea given, ask "What are you curious about?" and wait. If depth or count is
missing, ask both in **one** AskUserQuestion call:

- **How deep?** "Beginner to deep, depth 1 to 4 (Recommended)" · "Just the basics, 1 to 2" ·
  "Only the deep end, 3 to 5". If the topic already has reels, offer "Continue from depth
  N+1" and "Side concepts at depth N".
- **How many reels?** "3" · "4 (Recommended)" · "5".
- **Language**, only if the user wrote in a language other than English or asked: see
  "Languages" below.

## 2. Give the depth ladder, then go

Say the ladder in a few lines: depth, what it covers, what it needs. Depth 1 is first
contact and there is **no ceiling**. A depth can hold several **side concepts**: reels at
the same depth that need the same earlier reel but take another branch. The page's ← →
moves between reels at the same depth across all topics; ↑ goes back a level, ↓ deeper. A
topic that already has reels continues its ladder. Then carry on without waiting.

## 3. Write the scripts

One `$REELS/src/<id>.json` per reel. Copy the shape of `$REELS/src/llm-basics.json`:

- `id` `<topic-slug>-<part>` · `topic` (the exact string all its reels share) · `category` ·
  `domains` (see below) · `title` ·
  `date` today · `depth` · `tags` · `needs` [earlier reel ids] · `related` · `arts`
  "arts/<id>.js" · `cover` (scene index for the home card) · `keys` (caption words shown
  in amber) · optional `lang` and `voice`.
- `suggest`: 3 next reels to request, shown at the end of the reel and in Concepts, each
  `{kind, q}`: one `deeper` (the next level of this topic), one `side` (another branch at
  this depth, any topic) and one `new` (a concept this reel names but does not explain).
  Write `q` as a reel title question, and never suggest what an existing reel answers.
- `category` and `domains` sort reels for the menu and the graph. A category is broad (Tech,
  Science, Finance, Health, History…); a domain is a field inside it (LLMs, Machine learning,
  Robotics, System design, Neuroscience…). Reuse the ones already in reels.json; add a new one
  only when none fits. `domains` holds 1 or 2: the first is the reel's home, the same for every
  reel of a topic, and `category` is the home domain's category; add a second only when the
  reel is truly about that field too (LLM system design: `["LLMs", "System design"]`). `tags`
  stay free words for search.
- `scenes`: 6 to 9, each `{art, num?, head, say}`. Art names use a short prefix no other
  reel uses (every reel's drawings share one `ARTS` object, so a reused name replaces
  another reel's drawing; check reels.json first). Open with a hook (no `num`), then
  numbered points ("One. …"), end with an outro that names the next reel. From depth 3 up,
  the first scene is `<p>_prereq` "Before this, you need" naming the earlier reels.
- 60 to 90 seconds (about 150 to 230 words in English). Spoken style: short sentences, one
  idea each, concrete examples, no symbols read aloud.
- **Fact-check before recording.** List every factual claim (numbers, dates, names, how a
  system works) and check each one with a web search; fix or cut any you can't confirm.

## 4. Record

```bash
for r in <ids>; do "$VPY" "$SKILL/scripts/make_reel.py" "$REELS/src/$r.json" & done; wait
python3 "$SKILL/scripts/timings.py" "$REELS" <ids>
```

Check every id is in reels.json afterwards (parallel writes can race; rerun a missing one
alone). Timing sheets land in `$REELS/.work/`.

## 5. Draw and find sources, in parallel

Start in one message, all in the background:

- **One drawing agent per reel**, with [reference/draw-brief.md](reference/draw-brief.md)
  filled in for that reel.
- **One sources agent for the batch**, with
  [reference/sources-brief.md](reference/sources-brief.md). It writes
  `$REELS/.work/sources-<slug>.json`; merge with
  `python3 "$SKILL/scripts/set_sources.py" "$REELS" <file>`.

## 6. Check every scene

Serve the folder (`python3 -m http.server 8765 --directory "$REELS"`, or your preview
tool), run `python3 "$SKILL/scripts/sheet.py" "$REELS" <ids>` and open
`http://localhost:8765/_sheet.html` (about 1120×980). Look at every still: fix labels that
touch, run off an edge or cross a drawing, and rerun `node "$SKILL/scripts/check_arts.js"
"$REELS/arts/<id>.js"`. Delete `_sheet.html` afterwards.

## 7. Publish

Ask where, unless the user already said:

- **Local** (default): `python3 -m http.server 8765 --directory "$REELS"`, open
  `http://localhost:8765`. On a phone on the same Wi-Fi, use the computer's address.
- **Claude artifact**, if this session has the artifacts tools: publish the folder's files
  (index.html, reels.json, audio/, arts/; never `.work/`, `src/` or `_sheet.html`) and
  declare the db, user and dictation capabilities, so saved questions, view counts and
  voice input work on any device the user opens it on. If the config names an
  `artifact`, republish to that slug (pass its `read` as `shared_live`, and its title
  when public); after a first publish, save the new slug there. Then mark each question
  this run answered with `db_write`, merging `{status: "made", made: [<reel ids>],
  madeAt: today}`. On a shared page every `db_write` needs the same `shared_live` too.
- **Static hosting** (GitHub Pages, Netlify): the same files; questions then stay off.

## 8. Report

Two or three sentences: the reels made with their depths and lengths, what is deeper and
not made yet, how many saved questions are now answered, and anything not checked.

To share a reel as a GIF: `python3 "$SKILL/scripts/gif.py" "$REELS" <id> --from 0 --to 20`.

## Languages

Narration uses Kokoro v1.0. Set `"lang"` in the reel file (default `en-us`) and write the
`say` text in that language; `make_reel.py` picks a matching voice unless `"voice"` is set.

| lang | Language | Default voice |
|---|---|---|
| `en-us` | English (US) | af_heart |
| `en-gb` | English (UK) | bf_emma |
| `es` | Spanish | ef_dora |
| `fr-fr` | French | ff_siwis |
| `hi` | Hindi | hf_alpha |
| `it` | Italian | if_sara |
| `pt-br` | Portuguese (Brazil) | pf_dora |
| `ja` | Japanese (experimental) | jf_alpha |
| `cmn` | Mandarin (experimental) | zf_xiaobei |

The page's buttons and labels stay in English; headlines, captions and drawings follow the
script's language. Pick a font-safe language for drawing labels, or keep them short.

## The page, for reference

Each reel: Menu button (back to the page you came from, at the reel you left), depth badge (tap: Concepts), speed 1×/1.5×/2×, CC subtitles, tap left or right
to skip 5 s, swipe sideways for side concepts. Sheets: Concepts (↑ back, ← → side, ↓
deeper), Sources (top 5), Ask, Scenes. Home: Requested reels (artifact only), search,
category, domain (sections per domain, or per topic inside one domain), depth, order (newest, related, learning path) and viewed filters. Graph (menu tab, `#graph`): domains across, each holding its topics as columns, depth down; a domain chip lights every reel in it and lists the domains it links to; `needs` as solid arrows and `related` as dashed lines; tap a reel for what it builds on, leads to and relates to; dot fill is watch time. Statistics (menu tab, `#stats`): watch time, counted only while the voice plays, by day, hour, home domain and reel, plus a timeline; saved with the view counts (`data/users/<uid>/<reel id>`: `count`, `secs`, `log`), or in localStorage outside Claude. Keys: space,
← → scenes, `[` `]` side, `b` back, `c` subtitles, `s` speed. `?still=<id>:<scene>#<id>`
shows a scene's final frame; `?at=<id>:<seconds>#<id>` shows any moment.
