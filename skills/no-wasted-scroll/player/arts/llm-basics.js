/* Drawings for the reel "How does an LLM work?" (llm-basics). Times are seconds into each scene. */
(() => {
const {C, ARTS} = window.REEL;
const box = (A, at, x, y, w, ht, label, col = C.amber, size = 48, fill, tcol) => {
  A.r(at, x, y, w, ht, {stroke: col, d: 0.5, ...(fill ? {fill: col, fillStyle: fill} : {})});
  if (label) A.t(at + 0.35, x + w / 2, y + ht / 2 + size * 0.35, label, size, tcol || (fill ? C.ink : col));
};
const check = (A, at, x, y) => A.p(at, `M${x} ${y} l22 24 l46 -52`, {stroke: C.mint, strokeWidth: 8, d: 0.3});
const svgText = (A, x, y, size, col) => {
  const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
  [["x", x], ["y", y], ["font-size", size], ["fill", col], ["font-family", "Kalam, cursive"], ["font-weight", 700]].forEach(([k, v]) => t.setAttribute(k, v));
  A.root.appendChild(t);
  return t;
};

Object.assign(ARTS, {
  b_hook(A) {
    [[0.1, 220, "ChatGPT"], [0.7, 540, "Claude"], [1.3, 860, "Gemini"]].forEach(([at, x, s]) => A.t(at, x, 650, s, 50, C.sky));
    A.arrow(2.0, 220, 690, 450, 830, {stroke: C.dim, head: 24});
    A.arrow(2.1, 540, 690, 540, 830, {stroke: C.dim, head: 24});
    A.arrow(2.2, 860, 690, 630, 830, {stroke: C.dim, head: 24});
    box(A, 3.9, 290, 850, 500, 170, "guess the next word", C.amber, 44, "hachure");
    A.arrow(5.3, 440, 1030, 280, 1170, {stroke: C.ink, head: 24});
    A.arrow(5.4, 640, 1030, 720, 1170, {stroke: C.ink, head: 24});
    A.r(6.9, 130, 1190, 260, 150, {stroke: C.mint, d: 0.5});
    A.t(7.2, 260, 1285, "</>", 60, C.mint, {font: "ui-monospace, Menlo, monospace", weight: 600});
    A.t(7.4, 260, 1420, "write code", 42, C.ink);
    A.c(8.7, 720, 1240, 130, {stroke: C.mint, d: 0.4});
    A.l(8.9, 690, 1320, 750, 1320, {stroke: C.mint, d: 0.15}); A.l(9.0, 698, 1345, 742, 1345, {stroke: C.mint, d: 0.15});
    A.t(9.1, 720, 1420, "explain ideas", 42, C.ink);
  },
  b_next(A) {
    A.r(0.4, 90, 570, 900, 140, {stroke: C.sky, d: 0.5});
    A.arrow(0.8, 540, 720, 540, 800, {stroke: C.dim, head: 22});
    box(A, 0.9, 380, 810, 320, 150, "LLM", C.amber, 64, "hachure");
    A.arrow(1.8, 540, 970, 540, 1040, {stroke: C.dim, head: 22});
    [[560, C.mint, "hachure"], [230, C.dim], [120, C.dim]].forEach(([w, col, fs], i) =>
      A.r(2.0 + i * 0.2, 330, 1070 + i * 110, w, 80, {stroke: col, d: 0.4, ...(fs ? {fill: col, fillStyle: fs} : {})}));
    A.t(2.6, 540, 1440, "most likely next word", 40, C.amber);
    A.t(4.0, 120, 660, "The cat sat on the", 54, C.ink, {anchor: "start"});
    A.t(5.3, 300, 1125, "mat", 52, C.mint, {anchor: "end"});
    A.t(5.4, 300, 1235, "sofa", 46, C.dim, {anchor: "end"});
    A.t(5.5, 300, 1345, "floor", 46, C.dim, {anchor: "end"});
    A.t(5.3, 640, 660, "mat.", 54, C.mint, {anchor: "start"});
    check(A, 5.8, 800, 650);
  },
  b_loop(A) {
    const words = ["The", "cat", "sat", "on", "the", "mat"];
    const row = (at, y, n) => {
      for (let i = 0; i < n; i++) {
        const fresh = i === n - 1, x = 90 + i * 142, when = fresh ? at + 0.5 : at + i * 0.08;
        A.r(when, x, y, 130, 80, {stroke: fresh ? C.mint : C.ink, d: 0.3, ...(fresh ? {fill: C.mint, fillStyle: "hachure"} : {})});
        A.t(when + 0.2, x + 65, y + 54, words[i], 40, fresh ? C.ink : C.ink);
      }
    };
    row(0.4, 600, 4);
    A.arrow(1.6, 516 + 65, 690, 516 + 65, 735, {stroke: C.mint, head: 18, d: 0.3});
    row(1.9, 740, 5);
    A.arrow(3.0, 658 + 65, 830, 658 + 65, 875, {stroke: C.mint, head: 18, d: 0.3});
    row(3.3, 880, 6);
    A.t(3.6, 540, 1020, "word by word", 40, C.dim);
    A.r(5.3, 110, 1070, 860, 190, {stroke: C.sky, d: 0.5});
    A.lp(5.6, [[170, 1260], [150, 1310], [230, 1260]], {stroke: C.sky, d: 0.2});
    A.t(5.6, 540, 1400, "replies stream out", 46, C.amber);
    const typed = svgText(A, 150, 1185, 52, C.ink);
    A.tick(ts => { const n = Math.max(0, Math.min(6, Math.floor((ts - 5.5) * 5))); typed.textContent = words.slice(0, n).join(" "); });
  },
  b_tokens(A) {
    A.t(0.6, 260, 690, "words", 64, C.dim);
    A.l(1.5, 150, 670, 370, 665, {stroke: C.coral, strokeWidth: 7, d: 0.3});
    A.arrow(2.3, 410, 670, 570, 670, {stroke: C.dim, head: 24});
    A.t(2.5, 780, 690, "tokens", 64, C.amber);
    for (let i = 0; i < 3; i++) A.r(3.3 + i * 0.15, 670 + i * 80, 730, 60, 60, {stroke: C.amber, fill: C.amber, fillStyle: "hachure", d: 0.2});
    A.t(3.6, 540, 870, "small pieces of words", 42, C.dim);
    A.r(4.7, 120, 930, 840, 150, {stroke: C.ink, d: 0.5});
    A.t(5.0, 540, 1030, "unbelievable", 72, C.ink);
    [[6.8, 120, 220, "un", C.sky], [7.2, 370, 340, "believ", C.amber], [7.8, 740, 220, "able", C.mint]].forEach(([at, x, w, s, col]) => {
      A.arrow(at, x + w / 2, 1095, x + w / 2, 1185, {stroke: col, head: 20, d: 0.3});
      box(A, at + 0.1, x, 1200, w, 130, s, col, 56, "hachure");
    });
    A.t(7.9, 540, 1430, "3 tokens", 48, C.ink);
  },
  b_train(A) {
    A.r(0.6, 470, 640, 520, 520, {stroke: C.amber, d: 0.6});
    A.t(1.0, 730, 710, "LLM", 54, C.amber);
    A.t(2.0, 250, 640, "huge text", 50, C.sky);
    [[4.0, 690, "books"], [4.5, 870, "websites"], [5.1, 1050, "code"]].forEach(([at, y, s], i) => {
      box(A, at, 110, y, 280, 120, s, C.sky, 44, null, C.ink);
      if (i === 0) A.l(at + 0.2, 130, y + 15, 130, y + 105, {stroke: C.sky, d: 0.2});
      A.arrow(at + 0.3, 400, y + 60, 460, y + 60, {stroke: C.dim, head: 18, d: 0.3});
    });
    const dots = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) dots.push(A.c(5.9 + (j * 5 + i) * 0.03, 560 + i * 85, 790 + j * 95, 44, {stroke: C.dim, d: 0.2}));
    A.t(5.7, 730, 1245, "wrong guess", 44, C.coral);
    A.arrow(6.0, 730, 1200, 730, 1170, {stroke: C.coral, head: 18, d: 0.3});
    A.t(7.6, 730, 1325, "billions of numbers", 40, C.dim);
    A.t(8.8, 730, 1415, "= weights", 56, C.amber);
    A.tick(ts => {
      const on = ts > 6.3;
      dots.forEach((d, k) => { if (d && d.setAttribute) d.setAttribute("transform", on ? `translate(${(Math.sin(ts * 7 + k * 1.7) * 5).toFixed(1)} ${(Math.cos(ts * 6 + k * 2.3) * 5).toFixed(1)})` : ""); });
    });
  },
  b_smart(A) {
    box(A, 0.4, 330, 570, 420, 130, "to guess well", C.amber, 48, "hachure");
    [[1.3, 90, 270, "grammar"], [2.6, 405, 270, "facts"], [3.0, 720, 280, "reasoning"]].forEach(([at, x, w, s]) => {
      A.arrow(at, 540, 710, x + w / 2, 790, {stroke: C.dim, head: 20, d: 0.3});
      box(A, at + 0.1, x, 800, w, 120, s, C.mint, 44);
    });
    A.t(4.4, 540, 1010, "predict the next word", 42, C.ink);
    [40, 80, 130, 180, 240].forEach((h, i) => A.r(5.8 + i * 0.12, 100 + i * 115, 1380 - h, 75, h, {stroke: C.sky, fill: C.sky, fillStyle: "hachure", d: 0.25}));
    A.t(5.9, 100, 1440, "scale", 40, C.dim, {anchor: "start"});
    A.arrow(6.3, 130, 1320, 650, 1110, {stroke: C.amber, head: 26});
    A.t(6.6, 860, 1230, "looks like", 40, C.dim);
    A.t(6.9, 840, 1300, "understanding", 52, C.amber);
  },
  b_assist(A) {
    A.t(0.5, 90, 625, "raw model", 44, C.dim, {anchor: "start"});
    A.r(0.6, 90, 650, 900, 110, {stroke: C.dim, d: 0.5});
    A.t(0.9, 120, 720, "Capital of France?", 40, C.ink, {anchor: "start"});
    A.t(1.5, 510, 720, "Capital of Spain?", 40, C.coral, {anchor: "start"});
    A.t(1.9, 990, 625, "only continues", 40, C.coral, {anchor: "end"});
    A.r(2.5, 150, 840, 200, 100, {stroke: C.sky, d: 0.4}); A.lp(2.7, [[180, 940], [170, 975], [220, 940]], {stroke: C.sky, d: 0.2});
    A.r(2.9, 230, 900, 200, 90, {stroke: C.sky, d: 0.4}); A.lp(3.1, [[400, 990], [410, 1025], [370, 990]], {stroke: C.sky, d: 0.2});
    A.t(3.3, 290, 1085, "conversations", 40, C.sky);
    A.c(4.5, 680, 920, 150, {stroke: C.amber, d: 0.4});
    A.c(4.7, 652, 900, 16, {stroke: C.amber, fill: C.amber, fillStyle: "solid", d: 0.1}); A.c(4.7, 708, 900, 16, {stroke: C.amber, fill: C.amber, fillStyle: "solid", d: 0.1});
    A.p(4.8, "M645 945 Q680 975 715 945", {stroke: C.amber, d: 0.2});
    check(A, 5.0, 790, 930);
    A.l(5.2, 895, 880, 945, 935, {stroke: C.coral, strokeWidth: 7, d: 0.15}); A.l(5.3, 945, 880, 895, 935, {stroke: C.coral, strokeWidth: 7, d: 0.15});
    A.t(5.3, 790, 1085, "feedback from people", 38, C.amber);
    A.arrow(5.8, 290, 1110, 440, 1200, {stroke: C.dim, head: 20, d: 0.4});
    A.arrow(5.9, 790, 1110, 640, 1200, {stroke: C.dim, head: 20, d: 0.4});
    A.t(6.3, 90, 1240, "assistant", 44, C.mint, {anchor: "start"});
    A.r(6.3, 90, 1265, 900, 110, {stroke: C.mint, d: 0.5});
    A.t(6.5, 120, 1335, "Capital of France?", 40, C.ink, {anchor: "start"});
    A.t(6.9, 530, 1335, "Paris.", 44, C.mint, {anchor: "start"});
    check(A, 7.3, 700, 1325);
  },
  b_outro(A) {
    [[0.4, 580, "next-token predictor", C.amber], [2.6, 740, "trained on huge text", C.sky], [4.1, 900, "taught to be an assistant", C.mint]].forEach(([at, y, s, col], i) => {
      A.c(at, 130, y + 55, 80, {stroke: col, d: 0.3});
      A.t(at + 0.1, 130, y + 72, String(i + 1), 46, col);
      A.r(at + 0.1, 200, y, 790, 110, {stroke: col, d: 0.5});
      A.t(at + 0.4, 230, y + 72, s, 46, C.ink, {anchor: "start"});
    });
    A.t(6.1, 540, 1110, "next reel", 48, C.amber);
    A.r(6.9, 300, 1145, 480, 240, {stroke: C.ink, d: 0.5});
    A.c(7.1, 500, 1250, 120, {stroke: C.sky, d: 0.4});
    A.l(7.4, 545, 1295, 600, 1350, {stroke: C.sky, strokeWidth: 8, d: 0.2});
    A.t(7.5, 690, 1300, "?", 90, C.amber);
    A.t(7.3, 540, 1440, "the ideas inside", 44, C.ink);
  }
});
})();
