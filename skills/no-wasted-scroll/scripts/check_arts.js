// Usage: node check_arts.js <reels dir>/arts/<id>.js — lists elements outside the art zone and overlapping text labels.
const fs = require("fs");
const file = process.argv[2];
const C = {ink: "ink", dim: "dim", amber: "amber", coral: "coral", mint: "mint", sky: "sky"};
const ARTS = {};
global.window = {REEL: {C, ARTS, robot: (A, at, cx, top, s) => A._box("robot", cx - 150 * s, top, cx + 150 * s, top + 600 * s), gear: () => [], stick: () => {}}};
global.document = {createElementNS: () => ({setAttribute() {}, appendChild() {}})};
eval(fs.readFileSync(file, "utf8"));
const Z = {x0: 70, x1: 1010, y0: 540, y1: 1460};  /* headline above, captions and buttons below */
let problems = 0;
for (const [name, fn] of Object.entries(ARTS)) {
  const boxes = [], texts = [];
  const A = {
    root: {appendChild() {}}, ticks: [],
    _box(kind, x0, y0, x1, y1, at) { boxes.push({kind, x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), at}); },
    r(at, x, y, w, h) { A._box("rect", x, y, x + w, y + h, at); },
    c(at, x, y, d) { A._box("circle", x - d / 2, y - d / 2, x + d / 2, y + d / 2, at); },
    e(at, x, y, w, h) { A._box("ellipse", x - w / 2, y - h / 2, x + w / 2, y + h / 2, at); },
    l(at, a, b, c, d) { A._box("line", a, b, c, d, at); },
    lp(at, p) { A._box("path", Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1])), at); },
    pg(at, p) { A.lp(at, p); },
    p(at) {},
    arrow(at, a, b, c, d) { A._box("arrow", a, b, c, d, at); },
    t(at, x, y, s, size, col, o = {}) {
      const w = s.length * size * 0.5, an = o.anchor || "middle";
      const x0 = an === "start" ? x : an === "end" ? x - w : x - w / 2;
      const b = {kind: `text "${s}"`, x0, x1: x0 + w, y0: y - size * 0.8, y1: y + size * 0.25, at};
      boxes.push(b); texts.push(b);
    },
    g() { return {appendChild() {}}; },
    tick() {}
  };
  try { fn(A); } catch (e) { console.log(`${name}: THROWS ${e.message}`); problems++; continue; }
  for (const b of boxes) if (b.x0 < Z.x0 - 2 || b.x1 > Z.x1 + 2 || b.y0 < Z.y0 - 2 || b.y1 > Z.y1 + 2) { console.log(`${name}: outside zone: ${b.kind} [${b.x0|0},${b.y0|0} → ${b.x1|0},${b.y1|0}]`); problems++; }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) { console.log(`${name}: text overlap: ${a.kind} / ${b.kind}`); problems++; }
  }
  const late = boxes.filter(b => b.at > 30);
  if (late.length) console.log(`${name}: suspicious times > 30s`);
  console.log(`${name}: ${boxes.length} elements, ${texts.length} labels`);
}
console.log(problems ? `${problems} problem(s)` : "OK: all inside the zone, no label overlaps");
