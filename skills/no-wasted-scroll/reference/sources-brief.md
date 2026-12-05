# Brief for the sources agent

Fill in `<REELS>` (absolute path), the reel ids and the output slug, then send it as the agent's prompt
(general-purpose, run in background). One agent can cover a whole batch.

---

Find the top 5 learning sources for each of these short explainer reels. Write the result
to exactly one file:
<REELS>/.work/sources-<slug>.json (absolute path).
Touch no other file.

The reels (read each script to see what it covers and at what depth; depth 1 = beginner,
5 = research level): <REELS>/src/<id>.json for <ids>.

For each reel pick the 5 best resources on the open internet for someone who just watched
it and wants to learn that exact material more, at that depth:
- A mix: at least 2 YouTube videos and at least 2 articles, blog posts or docs; a free book
  chapter, course or landmark paper is fine from depth 3.
- Prefer widely respected, free sources (well-known teachers and channels, official lab or
  project blogs, university lectures, original papers). Each list matches its reel's depth;
  don't repeat a source across reels unless it is clearly the best fit.
- Verify every URL: WebSearch to find it, WebFetch to confirm the page exists and is what
  you claim. For YouTube, confirm with https://www.youtube.com/oembed?format=json&url=<url>
  and use the exact title it returns. Drop anything you can't verify. Canonical URLs only.

Output JSON in exactly this shape, best first:
{"<id>": [{"title": "…", "by": "author or channel", "kind": "video|article|course|paper|docs|book", "url": "https://…", "why": "≤ 12 words: what it adds for this reel"}, … 5 items], …}
Check it parses: python3 -c "import json;json.load(open('<file>'))".

Reply with one line per reel listing the 5 titles, and any URLs you could not verify.
