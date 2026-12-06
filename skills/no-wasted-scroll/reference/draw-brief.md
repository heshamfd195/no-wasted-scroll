# Brief for one drawing agent

Fill in `<id>`, `<REELS>` and `<SKILL>` (absolute paths), the reel's title and anything the
scenes should show concretely, then send it as the agent's prompt (general-purpose, run in
background).

---

Write the animated hand-drawn scene drawings for one short portrait explainer reel. Create
exactly one file: <REELS>/arts/<id>.js (absolute path).
Touch no other file, and leave no browser tab of your own open.

Inputs:
- Timing sheet (scene art names, durations, narration phrases with start times relative to
  each scene): <REELS>/.work/timings-<id>.txt
- Examples of the exact file format and style: <REELS>/arts/llm-basics.js and
  <REELS>/arts/nws-why.js (read both first). A prerequisite scene ("Before this, you need")
  shows the earlier reels as small cards with arrows into this one.
- The drawing API is the `Art` builder in <REELS>/index.html
  (`grep -n "function Art"` and read it): A.r(at,x,y,w,h,opts), A.c(at,cx,cy,diameter,opts), A.e,
  A.l(at,x1,y1,x2,y2,opts), A.lp(at,points,opts), A.pg(at,points,opts), A.p(at,svgPath,opts),
  A.arrow(at,x1,y1,x2,y2,opts), A.t(at,x,y,text,size,color,{anchor,font,weight}), A.g,
  A.tick(fn(sceneSeconds)) for per-frame animation. opts: stroke, strokeWidth, fill,
  fillStyle ("hachure"|"solid"), d (draw-in seconds). `at` is seconds from the scene start.
  window.REEL also has robot(A, at, cx, top, scale), a simple humanoid robot, and
  C = {ink, dim, amber, coral, mint, sky}.

File format: an IIFE, `const {C, ARTS, robot} = window.REEL;`, small helpers, then
`Object.assign(ARTS, { <artName>(A) {...}, ... })` with one function per scene art name in
the timing sheet, names exactly as given.

Rules:
- Canvas 1080×1920. Draw only in the art zone x 70–1010, y 540–1460: the headline sits
  above it, captions and buttons below.
- Each element appears when the narration says it (use the phrase times); everything has
  appeared before the scene ends.
- The player already shows each scene's number in the headline: don't draw your own
  numbered badge.
- Rich but readable on a phone: labels ≤ 34 characters, text size ≥ 30, one clear focal
  drawing per scene, consistent colour meaning (amber = key idea, mint = good/right,
  coral = bad/wrong, sky = parts/things, dim = support). Hand-drawn feel, no clutter,
  nothing overlapping.
- Never put text on a hachure fill: a box that holds a label gets an outline only. Keep
  hachure for shapes with no text. Leave a clear gap between a big number or year and
  the word after it, and don't put a cross mark right after a number (it reads as "×");
  write "wrong" instead.
- A scene's still (sheet.py, `?still=`) calls every `A.tick` at 5.2 s, so anything animated
  with `A.tick` (counters, growing bars, moving dots) must already look finished or
  sensible at 5.2 s.
- Draw the concrete things the narration names as simple sketches built from the
  primitives, not just labelled boxes. Show equations term by term as spoken, with a small
  worked example whose numbers you compute correctly.
- Verify: `node --check <file>` and `node <SKILL>/scripts/check_arts.js <file>`;
  fix until its last line says OK.

Reply briefly: one line per scene, any words or numbers you invented that the narration
doesn't contain, and the checker's last line.
