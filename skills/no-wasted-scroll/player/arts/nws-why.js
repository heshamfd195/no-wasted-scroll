/* Drawings for the reel "Make your scroll count" (nws-why). Times are seconds into each scene. */
(() => {
const {C, ARTS} = window.REEL;
const NUM = {font: "Inter, sans-serif", weight: 600};
const MONO = {font: "ui-monospace, Menlo, monospace", weight: 600, anchor: "start"};
const check = (A, at, x, y) => A.p(at, `M${x} ${y} l22 24 l46 -52`, {stroke: C.mint, strokeWidth: 8, d: 0.3});
// the numbered circle top left, and a short dim caption beside it
const badge = (A, at, n, cap) => {
  A.c(at, 130, 630, 80, {stroke: C.amber, d: 0.4});
  A.t(at + 0.15, 130, 647, String(n), 46, C.amber, NUM);
  if (cap) A.t(cap[0], 190, 645, cap[1], 40, C.dim, {anchor: "start"});
};
// fade a group from full to `to` between t0 and t1
const fade = (A, g, t0, t1, to = 0) => A.tick(ts => {
  const q = ts <= t0 ? 0 : ts >= t1 ? 1 : (ts - t0) / (t1 - t0);
  g.setAttribute("opacity", 1 - (1 - to) * q);
});
// a social-feed post: a picture block and two text lines
const feedCard = (A, at, x, y, w, h, parent, col = C.dim) => {
  const o = {stroke: col, parent};
  A.r(at, x, y, w, h, {...o, d: 0.4});
  if (w >= h) {
    const s = h - 28;
    A.r(at + 0.1, x + 14, y + 14, s, s, {...o, fill: col, fillStyle: "hachure", strokeWidth: 3, d: 0.3});
    A.l(at + 0.2, x + s + 34, y + h * 0.38, x + w - 18, y + h * 0.38, {...o, strokeWidth: 4, d: 0.2});
    A.l(at + 0.25, x + s + 34, y + h * 0.66, x + w - 70, y + h * 0.66, {...o, strokeWidth: 4, d: 0.2});
  } else {
    A.r(at + 0.1, x + 12, y + 12, w - 24, h * 0.5, {...o, fill: col, fillStyle: "hachure", strokeWidth: 3, d: 0.3});
    A.l(at + 0.2, x + 14, y + h * 0.7, x + w - 14, y + h * 0.7, {...o, strokeWidth: 4, d: 0.2});
    A.l(at + 0.25, x + 14, y + h * 0.85, x + w * 0.6, y + h * 0.85, {...o, strokeWidth: 4, d: 0.2});
  }
};
// a reel: a card with a play triangle
const reelCard = (A, at, x, y, w, h, col, parent) => {
  const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h) * 0.32;
  A.r(at, x, y, w, h, {stroke: col, strokeWidth: 5, parent, d: 0.4});
  A.pg(at + 0.3, [[cx - s * 0.4, cy - s * 0.5], [cx - s * 0.4, cy + s * 0.5], [cx + s * 0.55, cy]], {stroke: col, fill: col, fillStyle: "solid", parent, d: 0.2});
};
// a phone body: speaker slit on top, home bar below
const phone = (A, at, x, y, w, h, col = C.ink) => {
  A.r(at, x, y, w, h, {stroke: col, strokeWidth: 6, d: 0.6});
  A.l(at + 0.3, x + w / 2 - 30, y + 24, x + w / 2 + 30, y + 24, {stroke: col, strokeWidth: 5, d: 0.2});
  A.l(at + 0.4, x + w / 2 - 40, y + h - 22, x + w / 2 + 40, y + h - 22, {stroke: col, strokeWidth: 5, d: 0.2});
};
// a light bulb: glass, neck, base, filament
const bulb = (A, at, cx, cy, s, col, parent) => {
  const o = {stroke: col, parent};
  A.c(at, cx, cy, 100 * s, {...o, d: 0.5});
  A.lp(at + 0.3, [[cx - 20 * s, cy + 44 * s], [cx - 20 * s, cy + 68 * s], [cx + 20 * s, cy + 68 * s], [cx + 20 * s, cy + 44 * s]], {...o, d: 0.3});
  A.l(at + 0.45, cx - 14 * s, cy + 82 * s, cx + 14 * s, cy + 82 * s, {...o, d: 0.15});
  A.lp(at + 0.5, [[cx - 14 * s, cy + 10 * s], [cx - 7 * s, cy - 10 * s], [cx, cy + 10 * s], [cx + 7 * s, cy - 10 * s], [cx + 14 * s, cy + 10 * s]], {...o, strokeWidth: 3, d: 0.3});
};
const rays = (A, at, cx, cy, s, col) => [-160, -125, -90, -55, -20].forEach((deg, i) => {
  const a = deg * Math.PI / 180;
  A.l(at + i * 0.06, cx + Math.cos(a) * 66 * s, cy + Math.sin(a) * 66 * s, cx + Math.cos(a) * 94 * s, cy + Math.sin(a) * 94 * s, {stroke: col, strokeWidth: 6, d: 0.15});
});
// a speech bubble with three text lines
const speech = (A, at, x, y, w, h, col) => {
  A.r(at, x, y, w, h, {stroke: col, d: 0.4});
  A.lp(at + 0.2, [[x + 30, y + h], [x + 20, y + h + 38], [x + 70, y + h]], {stroke: col, d: 0.2});
  const n = h > 110 ? 3 : 2;
  for (let i = 0; i < n; i++) A.l(at + 0.3 + i * 0.1, x + 24, y + 34 + i * 30, x + w - (i === n - 1 ? 70 : 24), y + 34 + i * 30, {stroke: col, strokeWidth: 4, d: 0.2});
};
const videoIcon = (A, at, x, y) => {
  A.r(at, x, y, 70, 52, {stroke: C.sky, d: 0.25});
  A.pg(at + 0.15, [[x + 27, y + 14], [x + 27, y + 38], [x + 47, y + 26]], {stroke: C.sky, fill: C.sky, fillStyle: "solid", d: 0.15});
};
const articleIcon = (A, at, x, y) => {
  A.r(at, x, y, 48, 60, {stroke: C.sky, d: 0.25});
  [16, 30, 44].forEach((dy, i) => A.l(at + 0.1 + i * 0.05, x + 10, y + dy, x + 38, y + dy, {stroke: C.sky, strokeWidth: 3, d: 0.1}));
};

Object.assign(ARTS, {
  w_hook(A) {
    phone(A, 0.0, 360, 580, 360, 710);
    const old = A.g();
    feedCard(A, 0.3, 385, 640, 310, 175, null);
    feedCard(A, 0.45, 385, 835, 310, 175, old);
    feedCard(A, 0.6, 385, 1030, 310, 175, null);
    A.t(0.5, 210, 900, "every day", 38, C.dim);
    // the swipe
    A.c(1.5, 830, 1165, 44, {stroke: C.sky, fill: C.sky, fillStyle: "hachure", d: 0.3});
    A.arrow(1.6, 830, 1135, 830, 720, {stroke: C.sky, strokeWidth: 6, head: 26, d: 0.5});
    A.t(1.8, 830, 1240, "swipe", 40, C.sky);
    // the swiped post becomes an idea
    fade(A, old, 2.8, 3.2);
    A.r(2.9, 385, 835, 310, 175, {stroke: C.amber, strokeWidth: 6, d: 0.4});
    bulb(A, 3.0, 540, 918, 0.75, C.amber);
    rays(A, 3.5, 540, 918, 0.75, C.amber);
    // about a minute
    A.c(3.9, 380, 1385, 70, {stroke: C.amber, d: 0.3});
    A.l(3.95, 380, 1345, 380, 1335, {stroke: C.amber, strokeWidth: 6, d: 0.1});
    A.l(4.0, 380, 1385, 398, 1366, {stroke: C.amber, strokeWidth: 4, d: 0.15});
    A.t(4.0, 430, 1400, "about a minute", 46, C.amber, {anchor: "start"});
  },

  w_time(A) {
    badge(A, 0.0, 1, [0.4, "around the world"]);
    // a clock with two hours shaded
    const cx = 270, cy = 850, R = 130;
    A.c(1.4, cx, cy, R * 2, {stroke: C.ink, d: 0.5});
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      A.l(1.5 + k * 0.02, cx + Math.sin(a) * 108, cy - Math.cos(a) * 108, cx + Math.sin(a) * 122, cy - Math.cos(a) * 122, {stroke: C.dim, strokeWidth: 3, d: 0.1});
    }
    const wedge = [[cx, cy]];
    for (let deg = -90; deg <= -30; deg += 10) wedge.push([cx + Math.cos(deg * Math.PI / 180) * 98, cy + Math.sin(deg * Math.PI / 180) * 98]);
    A.pg(1.8, wedge, {stroke: C.amber, fill: C.amber, fillStyle: "hachure", d: 0.6});
    A.t(1.9, 460, 840, "2+ hours", 72, C.amber, {anchor: "start"});
    A.t(2.9, 460, 910, "a day, on social media", 38, C.ink, {anchor: "start"});
    A.t(4.1, 460, 970, "on average", 34, C.dim, {anchor: "start"});
    // what do you remember?
    A.e(4.8, 620, 1080, 620, 140, {stroke: C.dim, d: 0.6});
    A.c(5.3, 290, 1160, 34, {stroke: C.dim, d: 0.2});
    A.c(5.4, 250, 1190, 22, {stroke: C.dim, d: 0.2});
    A.t(6.3, 580, 1095, "yesterday's feed?", 44, C.ink);
    const q = A.g();
    A.t(6.5, 830, 1105, "?", 80, C.coral, {parent: q});
    fade(A, q, 6.9, 7.5, 0.15);
    // keep the habit, change what's in it
    phone(A, 7.5, 150, 1210, 180, 240);
    A.t(7.5, 400, 1290, "keep the habit", 46, C.mint, {anchor: "start"});
    const feed = A.g();
    feedCard(A, 7.6, 168, 1255, 144, 70, feed);
    feedCard(A, 7.7, 168, 1340, 144, 70, feed);
    fade(A, feed, 8.4, 8.8);
    A.t(8.4, 400, 1390, "change what's in it", 46, C.amber, {anchor: "start"});
    reelCard(A, 8.5, 168, 1255, 144, 70, C.amber);
    reelCard(A, 8.65, 168, 1340, 144, 70, C.amber);
  },

  w_pictures(A) {
    badge(A, 0.0, 2, [0.4, "Richard Mayer"]);
    A.t(0.9, 190, 690, "multimedia principle", 32, C.dim, {anchor: "start"});
    // words + pictures = a lit bulb
    bulb(A, 2.2, 790, 810, 1.3, C.dim);
    speech(A, 3.9, 100, 760, 190, 130, C.sky);
    A.t(4.0, 195, 970, "words", 36, C.sky);
    A.t(4.2, 335, 845, "+", 64, C.dim, NUM);
    A.r(4.4, 380, 760, 190, 130, {stroke: C.sky, d: 0.4});
    A.lp(4.6, [[395, 875], [450, 800], [490, 850], [520, 815], [555, 875]], {stroke: C.sky, d: 0.4});
    A.c(4.7, 530, 795, 36, {stroke: C.amber, fill: C.amber, fillStyle: "solid", d: 0.2});
    A.t(4.6, 475, 970, "pictures", 36, C.sky);
    A.t(4.9, 620, 845, "=", 64, C.dim, NUM);
    bulb(A, 5.0, 790, 810, 1.3, C.amber);
    A.c(5.2, 790, 810, 104, {stroke: C.amber, fill: C.amber, fillStyle: "hachure", d: 0.4});
    rays(A, 5.3, 790, 810, 1.3, C.amber);
    A.t(5.4, 790, 980, "learn better", 36, C.mint);
    // words alone: an unlit bulb
    speech(A, 5.5, 100, 1030, 190, 100, C.dim);
    A.t(5.8, 335, 1095, "=", 64, C.dim, NUM);
    bulb(A, 5.9, 410, 1068, 0.7, C.coral);
    A.t(6.0, 480, 1100, "words alone", 38, C.coral, {anchor: "start"});
    // the reel: a voice and a sketch, in step
    const wave = [];
    for (let i = 0; i <= 24; i++) wave.push([110 + i * 14, 1300 + Math.sin(i * 1.3) * (12 + 26 * Math.abs(Math.sin(i * 0.45)))]);
    A.lp(6.2, wave, {stroke: C.sky, strokeWidth: 4, d: 0.8});
    A.t(6.5, 280, 1395, "voice", 36, C.sky);
    A.p(7.7, "M640 1350 L640 1280 L700 1232 L760 1280 L760 1350 Z M685 1350 L685 1305 L715 1305 L715 1350", {stroke: C.amber, d: 1.2});
    A.pg(7.7, [[792, 1305], [882, 1215], [900, 1233], [810, 1323]], {stroke: C.ink, d: 0.3});
    A.pg(7.9, [[792, 1305], [810, 1323], [778, 1338]], {stroke: C.ink, fill: C.ink, fillStyle: "solid", d: 0.2});
    A.t(8.2, 700, 1405, "sketch", 36, C.amber);
    A.arrow(9.0, 470, 1300, 615, 1300, {stroke: C.mint, strokeWidth: 5, head: 18, d: 0.3});
    A.arrow(9.0, 615, 1300, 470, 1300, {stroke: C.mint, strokeWidth: 5, head: 18, d: 0.3});
    A.t(9.2, 542, 1258, "in step", 36, C.mint);
  },

  w_depth(A) {
    badge(A, 0.0, 3, [0.5, "about a minute"]);
    // depth steps, one below the other
    const step = (at, i, col) => {
      const x = 110 + i * 130, y = 720 + i * 140;
      A.r(at, x, y, 260, 90, {stroke: col, strokeWidth: i ? 5 : 7, d: 0.4});
      A.t(at + 0.25, x + 130, y + 59, `depth ${i + 1}`, 40, col);
      if (i) A.arrow(at - 0.1, x + 70, y - 45, x + 70, y - 5, {stroke: C.dim, head: 16, d: 0.2});
    };
    step(2.2, 0, C.amber);
    A.t(3.4, 395, 778, "first contact", 36, C.dim, {anchor: "start"});
    step(5.1, 1, C.sky);
    step(5.6, 2, C.sky);
    step(6.1, 3, C.sky);
    // and on, with no ceiling
    A.arrow(7.0, 630, 1240, 630, 1420, {stroke: C.amber, strokeWidth: 6, head: 24, d: 0.5});
    A.t(7.3, 660, 1350, "no ceiling", 44, C.amber, {anchor: "start"});
    // or sideways
    A.arrow(8.0, 505, 905, 722, 905, {stroke: C.mint, strokeWidth: 5, head: 20, d: 0.4});
    A.t(8.1, 612, 878, "sideways", 32, C.mint);
    A.r(8.3, 730, 860, 260, 90, {stroke: C.mint, d: 0.4});
    A.t(8.6, 860, 918, "side concept", 36, C.mint);
  },

  w_case(A) {
    badge(A, 0.0, 4, [0.5, "a real case"]);
    // a one-day calendar page
    A.r(1.4, 110, 700, 280, 290, {stroke: C.ink, d: 0.5});
    A.r(1.6, 110, 700, 280, 70, {stroke: C.coral, fill: C.coral, fillStyle: "hachure", d: 0.4});
    [170, 330].forEach((x, i) => A.l(1.7 + i * 0.1, x, 686, x, 716, {stroke: C.ink, strokeWidth: 7, d: 0.15}));
    A.t(1.9, 250, 905, "Day 1", 72, C.ink);
    // eighteen reels, counted as they appear
    const cnt = A.t(2.5, 990, 655, "18 reels", 56, C.amber, {anchor: "end"});
    for (let k = 0; k < 18; k++) {
      const x = 450 + (k % 6) * 92, y = 720 + Math.floor(k / 6) * 95, at = 2.5 + k * 0.095;
      A.r(at, x, y, 62, 80, {stroke: C.sky, strokeWidth: 4, d: 0.2});
      A.pg(at + 0.1, [[x + 24, y + 28], [x + 24, y + 52], [x + 42, y + 40]], {stroke: C.sky, fill: C.sky, fillStyle: "solid", strokeWidth: 3, d: 0.1});
    }
    A.tick(ts => { cnt.textContent = `${ts < 2.5 ? 0 : Math.min(18, Math.floor((ts - 2.5) / 0.095) + 1)} reels`; });
    // five topics
    const chip = (at, x, y, w, label) => {
      A.r(at, x, y, w, 80, {stroke: C.sky, d: 0.4});
      A.t(at + 0.2, x + w / 2, y + 54, label, 40, C.ink);
    };
    const ring = (at, x, y, w) => A.r(at, x - 8, y - 8, w + 16, 96, {stroke: C.amber, strokeWidth: 6, d: 0.4});
    chip(4.4, 110, 1030, 160, "LLMs");
    chip(4.6, 110, 1150, 120, "RL");
    chip(4.75, 255, 1150, 220, "LLM apps");
    chip(4.9, 500, 1150, 180, "Robots");
    chip(5.05, 705, 1150, 160, "Kafka");
    A.t(5.0, 880, 1085, "5 topics", 40, C.sky);
    ring(5.7, 110, 1030, 160);
    A.arrow(7.0, 292, 1070, 350, 1070, {stroke: C.amber, head: 16, d: 0.25});
    A.t(7.1, 365, 1083, "up to research level", 36, C.amber, {anchor: "start"});
    ring(8.4, 705, 1150, 160);
    // no mood? one more reel
    A.pg(10.2, [[110, 1290], [700, 1276], [708, 1446], [118, 1455]], {stroke: C.dim, d: 0.6});
    A.t(11.4, 150, 1350, "no mood?", 46, C.coral, {anchor: "start"});
    A.t(12.5, 150, 1420, "one more reel", 46, C.mint, {anchor: "start"});
    reelCard(A, 12.6, 540, 1305, 100, 125, C.mint);
  },

  w_trust(A) {
    badge(A, 0.0, 5, [0.5, "top 5 sources"]);
    // a reel's source list
    A.r(0.5, 110, 700, 500, 530, {stroke: C.ink, d: 0.6});
    const kinds = ["video", "article", "video", "article", "video"];
    kinds.forEach((kind, k) => {
      const y0 = 725 + k * 98, at = 0.9 + k * 0.25;
      if (kind === "video") videoIcon(A, at, 140, y0 + 14); else articleIcon(A, at, 151, y0 + 10);
      A.l(at + 0.15, 240, y0 + 30, 480, y0 + 30, {stroke: C.dim, strokeWidth: 4, d: 0.2});
      A.l(at + 0.2, 240, y0 + 56, 420, y0 + 56, {stroke: C.dim, strokeWidth: 4, d: 0.2});
      check(A, 3.9 + k * 0.15, 512, y0 + 45);
    });
    videoIcon(A, 2.7, 660, 760);
    A.t(2.8, 750, 800, "videos", 38, C.sky, {anchor: "start"});
    articleIcon(A, 3.1, 671, 850);
    A.t(3.2, 750, 895, "articles", 38, C.sky, {anchor: "start"});
    A.t(4.0, 660, 995, "check it", 40, C.mint, {anchor: "start"});
    A.arrow(5.1, 630, 1090, 950, 1090, {stroke: C.mint, strokeWidth: 5, head: 22, d: 0.4});
    A.t(5.3, 650, 1160, "go further", 38, C.mint, {anchor: "start"});
    // a question becomes the next reel
    A.r(6.1, 110, 1280, 220, 120, {stroke: C.amber, d: 0.4});
    A.lp(6.3, [[140, 1400], [130, 1445], [185, 1400]], {stroke: C.amber, d: 0.2});
    A.t(6.4, 220, 1370, "?", 80, C.amber);
    A.arrow(7.6, 345, 1340, 545, 1340, {stroke: C.ink, head: 22, d: 0.3});
    A.r(7.8, 560, 1270, 120, 180, {stroke: C.mint, fill: C.mint, fillStyle: "hachure", d: 0.4});
    A.pg(8.0, [[605, 1330], [605, 1390], [650, 1360]], {stroke: C.ink, fill: C.ink, fillStyle: "solid", d: 0.2});
    A.t(8.1, 720, 1375, "next reel", 44, C.mint, {anchor: "start"});
  },

  w_outro(A) {
    // swap one scroll for one reel
    feedCard(A, 0.0, 260, 580, 140, 180, null);
    A.t(0.3, 330, 810, "one scroll", 36, C.dim);
    A.arrow(0.8, 430, 670, 580, 670, {stroke: C.amber, strokeWidth: 6, head: 22, d: 0.4});
    reelCard(A, 1.1, 610, 580, 140, 180, C.mint);
    A.t(1.4, 680, 810, "one reel", 36, C.mint);
    // the terminal
    A.r(2.0, 100, 860, 880, 160, {stroke: C.ink, d: 0.5});
    A.l(2.2, 100, 900, 980, 900, {stroke: C.dim, strokeWidth: 3, d: 0.3});
    [C.coral, C.amber, C.mint].forEach((col, i) => A.c(2.2 + i * 0.05, 135 + i * 30, 880, 16, {stroke: col, fill: col, fillStyle: "solid", strokeWidth: 3, d: 0.1}));
    const cmd = "/no-wasted-scroll";
    const typed = A.t(2.0, 135, 975, cmd, 42, C.ink, MONO);
    A.tick(ts => {
      const n = Math.max(0, Math.min(cmd.length, Math.floor((ts - 2.0) / 1.4 * cmd.length)));
      typed.textContent = cmd.slice(0, n) + (n < cmd.length && ts >= 2.0 ? "▌" : "");
    });
    A.t(3.7, 135 + 18 * 0.6 * 42, 975, "<idea>", 42, C.amber, MONO);
    A.t(3.9, 540, 1080, "anything you're curious about", 34, C.dim);
    // start right here
    A.arrow(5.8, 175, 1045, 238, 1215, {stroke: C.amber, strokeWidth: 5, head: 20, d: 0.4});
    A.r(5.9, 250, 1150, 580, 290, {stroke: C.amber, strokeWidth: 6, d: 0.5});
    A.t(7.0, 540, 1225, "How does an LLM work?", 44, C.ink);
    A.c(7.2, 540, 1340, 130, {stroke: C.amber, d: 0.3});
    A.pg(7.3, [[520, 1305], [520, 1375], [580, 1340]], {stroke: C.amber, fill: C.amber, fillStyle: "solid", d: 0.2});
  }
});
})();
