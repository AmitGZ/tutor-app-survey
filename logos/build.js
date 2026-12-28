// Builds circle-constructed logo marks with paper.js boolean ops.
// Each mark is defined in a 100x100 space; every curve comes from a circle
// that is recorded so the construction view can draw it.
const fs = require('fs');
const paper = require('paper');
paper.setup(new paper.Size(100, 100));
const P = paper;

let cur = [];
const C = (x, y, r, aux = false) => {
  cur.push({ cx: x, cy: y, r, aux });
  return new P.Path.Circle({ center: [x, y], radius: r, insert: false });
};
const Cq = (x, y, r) => new P.Path.Circle({ center: [x, y], radius: r, insert: false }); // not shown
const U = (a, ...b) => b.reduce((s, x) => s.unite(x, { insert: false }), a);
const S = (a, ...b) => b.reduce((s, x) => s.subtract(x, { insert: false }), a);
const I = (a, b) => a.intersect(b, { insert: false });
const R = (x1, y1, x2, y2) => new P.Path.Rectangle({ from: [x1, y1], to: [x2, y2], insert: false });
const poly = (pts) => new P.Path({ segments: pts, closed: true, insert: false });
const rad = (d) => (d * Math.PI) / 180;

// Lens: intersection of two equal circles whose chord runs from p to q.
function lens(p, q, bulge, show = true) {
  const [x1, y1] = p, [x2, y2] = q;
  const L = Math.hypot(x2 - x1, y2 - y1), h = L / 2;
  const Rr = (h * h + bulge * bulge) / (2 * bulge);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
  const d = Rr - bulge;
  const mk = show ? C : Cq;
  return I(mk(mx + nx * d, my + ny * d, Rr), mk(mx - nx * d, my - ny * d, Rr));
}

// Band: part of a ring between angles a0..a1 (degrees, screen coords), round caps.
function band(cx, cy, rin, rout, a0, a1, caps = true) {
  const ring = S(C(cx, cy, rout), C(cx, cy, rin));
  const pts = [[cx, cy]];
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 20));
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    pts.push([cx + 3 * rout * Math.cos(a), cy + 3 * rout * Math.sin(a)]);
  }
  let shape = I(ring, poly(pts));
  if (caps) {
    const rm = (rin + rout) / 2, rc = (rout - rin) / 2;
    for (const a of [a0, a1]) shape = U(shape, C(cx + rm * Math.cos(rad(a)), cy + rm * Math.sin(rad(a)), rc));
  }
  return shape;
}

const logos = [];
function def(id, name, idea, fn) {
  cur = [];
  const shape = fn();
  logos.push({ id, name, idea, shape, circles: cur });
}

// 1. Tutor and student side by side
def('together', 'Together', 'A tutor and a student, side by side', () => {
  const base = R(0, 0, 100, 86);
  const tutor = U(C(40, 37, 13), I(C(40, 86, 26), base));
  const sHead = C(71, 55, 8.5), sBody = I(C(71, 86, 16), base);
  const cut = U(Cq(71, 55, 13), Cq(71, 86, 20.5));
  return U(S(tutor, cut), sHead, sBody);
});

// 2. Speech bubble with an open book inside
def('bubble', 'Talk', 'A lesson is a conversation: a speech bubble holding an open book', () => {
  const disk = C(52, 46, 36);
  const tail = S(I(C(40, 70, 24), R(0, 50, 60, 100)), C(18, 70, 20));
  let shape = U(disk, tail);
  const left = lens([52, 62], [31, 37], 6.5);
  const right = lens([52, 62], [73, 37], 6.5);
  return S(shape, left, right);
});

// 3. A reader: head over an open book (also a sun rising over pages)
def('reader', 'Reader', 'A head over an open book; also reads as a sun rising over pages', () => {
  const head = C(50, 24, 13);
  const left = lens([50, 86], [14, 46], 10);
  const right = lens([50, 86], [86, 46], 10);
  return U(head, left, right);
});

// 4. A smiling calendar tile
def('calendar', 'Smile', 'A calendar page that smiles: lessons that run themselves', () => {
  const r = 18;
  const tile = U(
    R(8 + r, 18, 92 - r, 92), R(8, 18 + r, 92, 92 - r),
    C(8 + r, 18 + r, r), C(92 - r, 18 + r, r), C(8 + r, 92 - r, r), C(92 - r, 92 - r, r));
  const pill = (x, gap) => U(Cq(x, 14, 5 + gap), Cq(x, 21, 5 + gap), R(x - 5 - gap, 14, x + 5 + gap, 21));
  C(34, 14, 5); C(66, 14, 5); // tab ends
  let shape = S(tile, pill(34, 4), pill(66, 4));
  shape = U(shape, pill(34, 0), pill(66, 0));
  const smile = S(C(50, 56, 20), C(50, 47, 22));
  return S(shape, C(37, 50, 5.5), C(63, 50, 5.5), smile);
});

// 5. A student's head under a graduation cap
def('grad', 'Grad', 'A student under a graduation cap: a head and one lens', () => {
  const head = C(50, 62, 25);
  const cap = lens([12, 30], [88, 26], 9);
  const gap = lens([8, 30.3], [92, 25.7], 14, true);
  const tassel = U(R(77.5, 28, 80.5, 46), C(79, 48, 4));
  return U(S(head, gap, Cq(79, 40, 9)), cap, tassel);
});

// 6. A friendly face wearing round study glasses
def('nerd', 'Nerd', 'A friendly face in round study glasses', () => {
  const face = C(50, 50, 42);
  const frames = U(S(C(33, 46, 13.5), C(33, 46, 8)), S(C(67, 46, 13.5), C(67, 46, 8)), band(50, 47, 4, 8.5, -160, -20, false));
  const smile = S(C(50, 63, 11), C(50, 57.5, 12.5));
  return S(face, frames, smile);
});

// 6b. Two linked rings: a tutor and a student, woven together
def('link', 'Link', 'Two rings woven together: a tutor and a student, connected', () => {
  const A = S(C(38, 50, 30), C(38, 50, 20));
  const B = S(C(70, 50, 22), C(70, 50, 13));
  const Adil = S(Cq(38, 50, 34), Cq(38, 50, 16));
  const Bdil = S(Cq(70, 50, 26), Cq(70, 50, 9));
  // Where the two ring centerlines cross; each crossing gets its own cut circle.
  const r1 = 25, r2 = 17.5, d = 32, a = (d * d + r1 * r1 - r2 * r2) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
  const B2 = S(B, I(Adil, C(38 + a, 50 - h, 11, true)));
  const A2 = S(A, I(Bdil, C(38 + a, 50 + h, 11, true)));
  return U(A2, B2);
});

// 7. Geometric S with a head: the S becomes a learner
def('s-figure', 'S figure', 'An S drawn from two circles; the dot makes it a person', () => {
  const top = band(50, 39, 6, 18, -270, -25);
  const bot = band(50, 63, 6, 18, -90, 160);
  return U(top, bot, C(74, 17, 8));
});

// 8. The current character, modernized: S with eyes and a cap
def('s-mascot', 'S mascot', 'Today\u2019s S character, simplified: eyes and a cap, nothing else', () => {
  const top = band(50, 42, 5, 21, -270, -20);
  const bot = band(50, 68, 5, 21, -90, 160);
  let s = U(top, bot);
  s = S(s, C(43.5, 30, 4), C(56.5, 30, 4));
  const cap = lens([24, 16], [76, 12], 7);
  const capGap = lens([22, 16.2], [78, 11.8], 11, false);
  s = S(s, capGap);
  const tassel = U(R(70.5, 14, 73, 26), C(71.75, 28, 3.2));
  return U(s, cap, tassel);
});

// Normalize: fit each mark into the 100 box with an 8 unit margin.
const out = logos.map(({ id, name, idea, shape, circles }) => {
  const b = shape.bounds;
  const s = 84 / Math.max(b.width, b.height);
  const tx = 50 - (b.x + b.width / 2) * s, ty = 50 - (b.y + b.height / 2) * s;
  shape.scale(s, new P.Point(0, 0));
  shape.translate(new P.Point(tx, ty));
  const r2 = (v) => Math.round(v * 100) / 100;
  return {
    id, name, idea,
    d: shape.pathData.replace(/(\d+\.\d{2})\d+/g, '$1'),
    circles: circles.map((c) => ({ cx: r2(c.cx * s + tx), cy: r2(c.cy * s + ty), r: r2(c.r * s), aux: c.aux })),
  };
});
fs.writeFileSync(__dirname + '/logos.json', JSON.stringify(out, null, 1));

// Preview sheet: mark, construction view, app icon, small sizes.
const blue = '#2563EB';
const svg = (l, opts = {}) => {
  const { color = blue, bg = 'none', size = 160, construct = false, rx = 0 } = opts;
  const circ = construct ? l.circles.map((c) => `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="none" stroke="#94A3B8" stroke-width="0.35"${c.aux ? ' stroke-dasharray="1.5 1.5"' : ''}/>`).join('') : '';
  const fillOp = construct ? 0.18 : 1;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><rect width="100" height="100" rx="${rx}" fill="${bg}"/>${construct ? '' : ''}<path d="${l.d}" fill="${color}" fill-opacity="${fillOp}"/>${circ}${construct ? `<path d="${l.d}" fill="none" stroke="${color}" stroke-width="0.6"/>` : ''}</svg>`;
};
const icon = (l, size) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${blue}"/><g transform="translate(18 18) scale(.64)"><path d="${l.d}" fill="#fff"/></g></svg>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;margin:16px;background:#fff}.row{display:flex;gap:16px;align-items:center;border-bottom:1px solid #eee;padding:8px 0}.dark{background:#0F172A;padding:8px;border-radius:8px}</style>
${out.map((l) => `<div class="row"><b style="width:90px">${l.name}</b>${svg(l)}${svg(l, { construct: true })}${icon(l, 120)}<div class="dark">${svg(l, { color: '#60A5FA', size: 120 })}</div>${icon(l, 40)}${svg(l, { size: 24 })}${svg(l, { size: 16 })}</div>`).join('')}`;
fs.writeFileSync(__dirname + '/preview.html', html);
console.log(out.map((l) => `${l.id}: ${l.d.length} chars, ${l.circles.length} circles`).join('\n'));

// Standalone SVG files, one per mark, for the survey and for anyone to open in a vector editor.
const outDir = process.argv[2];
if (outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const l of out) {
    fs.writeFileSync(`${outDir}/${l.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${l.name}"><path d="${l.d}" fill="#2563EB"/></svg>\n`);
  }
  fs.writeFileSync(`${outDir}/logos.json`, JSON.stringify(out, null, 1) + '\n');
}
