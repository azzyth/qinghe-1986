// The Scent of 1986: all world art, drawn in code (no image files).
// Classic scripts on purpose, so index.html still opens straight from file://.
// core.js: shared pixel tools. people.js: characters and portraits. world.js: ground, trees, houses, props.
// Nothing in this folder knows about story, saves or input.
window.QART = (function () {
'use strict';
const T = 32;
const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.round(w); cv.height = Math.round(h); cv.getContext('2d', { willReadFrequently: true }); return cv; };

// ---------- its own random generator, so map seeds in index.html are never disturbed ----------
let rs = 1;
const seed = n => { rs = (Math.abs(n | 0) % 2147483646) + 1; };
const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const ri = n => R() * n | 0;
const pickOf = a => a[ri(a.length)];

// ---------- colour ----------
const rgb = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const dark = (c, t = .25) => mix(c, '#2a1e3c', t);    // shadows lean violet, never plain grey
const lite = (c, t = .25) => mix(c, '#fff6d8', t);    // light leans to warm sun
const bright = c => rgb(c).reduce((a, b) => a + b);
const u32 = h => { const [r, g, b] = rgb(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };

// ---------- hard-edged pixel shapes (canvas arcs are smoothed, these are not) ----------
const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function disc(g, c, cx, cy, rx, ry = rx) {
  g.fillStyle = c;
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
    const w = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)), x0 = Math.ceil(cx - w - .01), x1 = Math.floor(cx + w + .01);
    if (x1 >= x0) g.fillRect(x0, y, x1 - x0 + 1, 1);
  }
}
function poly(g, c, pts) {
  g.fillStyle = c;
  const ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = [], yc = y + .5;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) { const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]); if (x1 > x0) g.fillRect(x0, y, x1 - x0, 1); }
  }
}
function line(g, c, x0, y0, x1, y1, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) P(g, c, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w);
}
function curve(g, c, x0, y0, cx, cy, x1, y1, w = 1) {
  let px = x0, py = y0;
  for (let i = 1; i <= 14; i++) { const t = i / 14, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1; line(g, c, px, py, x, y, w); px = x; py = y; }
}
// soft dark outline, tinted by whatever it wraps
function outline(cv, strength = .62, tint = [52, 30, 48]) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, im = g.getImageData(0, 0, W, H), s = im.data, o = new Uint8ClampedArray(s);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (s[i + 3] > 90) continue;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = (ny * W + nx) * 4; if (s[j + 3] < 250) continue;
      for (let k = 0; k < 3; k++) o[i + k] = s[j + k] * (1 - strength) * .7 + tint[k] * strength;
      o[i + 3] = 255; break;
    }
  }
  im.data.set(o); g.putImageData(im, 0, 0); return cv;
}
const groundShadow = (g, x, y, rx, ry = rx * .36, a = .24) => disc(g, `rgba(38,34,72,${a})`, x, y, rx, ry);

// ---------- Chinese characters, cut to hard pixels ----------
const glyphs = {};
function glyph(ch, size, weight) {
  const k = ch + size + weight; if (glyphs[k]) return glyphs[k];
  const S = size + 4, cv = mk(S, S), g = cv.getContext('2d', { willReadFrequently: true });
  g.font = `${weight} ${size}px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans SC","SimHei",sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(ch, S / 2, S / 2 + 1);
  const d = g.getImageData(0, 0, S, S).data, pts = [];
  for (let i = 0; i < S * S; i++) if (d[i * 4 + 3] > 118) pts.push([i % S - 2, (i / S | 0) - 2]);
  return glyphs[k] = pts;
}
function hanzi(g, text, x, y, size, c, o = {}) {   // x, y = top-left of the first cell
  [...text].forEach((ch, i) => {
    const ox = x + (o.vertical ? 0 : i * (size + (o.gap || 0))), oy = y + (o.vertical ? i * (size + (o.gap || 0)) : 0);
    g.fillStyle = c; for (const [px, py] of glyph(ch, size, o.weight || 'normal')) g.fillRect(Math.round(ox + px), Math.round(oy + py), 1, 1);
  });
}

return { T, mk, seed, R, ri, pickOf, rgb, hex, mix, dark, lite, bright, u32, P, disc, poly, line, curve, outline, groundShadow, hanzi };
})();
