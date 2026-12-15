// Ground, trees, Jiangnan houses and 1986 props.
(function (A) {
'use strict';
const { T, mk, seed, R, ri, pickOf, rgb, mix, dark, lite, u32, P, disc, poly, line, curve, outline, groundShadow, hanzi } = A;

// ================================================================ noise (tileable, 256 x 256)
function noiseTile(cell, s) {
  seed(s); const n = 256 / cell, v = Array.from({ length: n * n }, R), out = new Float32Array(65536), sm = t => t * t * (3 - 2 * t);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const gx = x / cell | 0, gy = y / cell | 0, fx = sm(x / cell - gx), fy = sm(y / cell - gy), x1 = (gx + 1) % n, y1 = (gy + 1) % n;
    const a = v[gy * n + gx], b = v[gy * n + x1], c = v[y1 * n + gx], d = v[y1 * n + x1]; out[y << 8 | x] = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  }
  return out;
}
const N64 = noiseTile(64, 11), N16 = noiseTile(16, 23), N8 = noiseTile(8, 37), WHITE = (() => { seed(91); return Float32Array.from({ length: 65536 }, R); })();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);

// ================================================================ ground
const RAMP = {
  grass: ['#5fa24c', '#74b758', '#87c765', '#9dd573'], hill: ['#6dad4c', '#84c25a', '#98d168', '#b0df7a'], orchard: ['#6aa64e', '#80b95b', '#93c868', '#a8d678'], forest: ['#3f7f48', '#4c9050', '#5aa05a', '#6cb065'],
  bamboo: ['#5c9a52', '#6fae5d', '#83bd68', '#a5cb78'], flower: ['#64aa50', '#79bd5c', '#8ccb68', '#a2d877'], path: ['#cfa96c', '#e0bf84', '#ebcf97', '#f5deac'], sand: ['#dcc08c', '#ead3a0', '#f3e0b2', '#fbecc6'],
  water: ['#3c93b4', '#4aa8c2', '#5fbccd', '#86d3d8'], lotus: ['#3a8c98', '#479fa6', '#5bb2b2', '#82cbc4'], quay: ['#9a9c9c', '#adafab', '#bfc0b8', '#d2d1c6'],
};
for (const k in RAMP) RAMP[k] = RAMP[k].map(u32);
// C: tile constants of index.html. Soft terrain gets wobbly, rounded borders; paved terrain keeps its straight edge.
function ground(map, C) {
  const W = map.W * T, H = map.H * T, cv = mk(W, H), g = cv.getContext('2d'), im = g.createImageData(W, H), px = new Uint32Array(im.data.buffer), id = new Uint8Array(W * H);
  const soft = {}; for (const t of [C.G, C.PATH, C.WATER, C.LAV, C.SAND, C.GARDEN, C.FOREST, C.ORCHARD, C.HILL, C.TEA, C.BAMBOO_FLOOR, C.LOTUS_WATER, C.WILDFLOWER]) soft[t] = 1;
  const quay = map.id === 'village' || map.id === 'town', tile = (x, y) => map.tile[Math.max(0, Math.min(map.H - 1, y)) * map.W + Math.max(0, Math.min(map.W - 1, x))];
  for (let ty = 0; ty < map.H; ty++) for (let tx = 0; tx < map.W; tx++) {
    const own = tile(tx, ty); let same = !soft[own];
    if (!same) { same = true; for (let dy = -1; dy <= 1 && same; dy++) for (let dx = -1; dx <= 1; dx++) { const n = tile(tx + dx, ty + dy); if (n !== own && soft[n]) { same = false; break; } } }
    for (let y = ty * T; y < ty * T + T; y++) for (let x = tx * T; x < tx * T + T; x++) {
      let t = own;
      if (!same) {
        const k = (y & 255) << 8 | (x & 255), straight = quay && (own === C.SAND || own === C.WATER), amp = straight ? 1.5 : 11;
        const fx = (x + (N16[k] - .5) * amp + (N8[k] - .5) * amp * .5) / T - .5, fy = (y + (N16[k ^ 0x8040] - .5) * amp + (N8[k ^ 0x4080] - .5) * amp * .5) / T - .5, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0;
        const c = [tile(x0, y0), tile(x0 + 1, y0), tile(x0, y0 + 1), tile(x0 + 1, y0 + 1)].map(n => soft[n] ? n : own), w = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v]; let best = -1;
        for (let i = 0; i < 4; i++) { let s = 0; for (let j = 0; j < 4; j++) if (c[j] === c[i]) s += w[j]; if (s > best) { best = s; t = c[i]; } }
      }
      id[y * W + x] = t;
    }
  }
  const rampOf = { [C.G]: RAMP.grass, [C.PATH]: RAMP.path, [C.WATER]: RAMP.water, [C.LAV]: RAMP.orchard, [C.SAND]: quay ? RAMP.quay : RAMP.sand, [C.GARDEN]: RAMP.flower, [C.FOREST]: RAMP.forest, [C.ORCHARD]: RAMP.orchard, [C.HILL]: RAMP.hill, [C.TEA]: RAMP.orchard, [C.BAMBOO_FLOOR]: RAMP.bamboo, [C.LOTUS_WATER]: RAMP.lotus, [C.WILDFLOWER]: RAMP.flower };
  const isWater = t => t === C.WATER || t === C.LOTUS_WATER, bank = [u32('#5d6670'), u32('#727a80'), u32('#8b9192')], mud = [u32('#7c6248'), u32('#94764f'), u32('#ac8c5e')], foam = u32('#c9eeea'), deep = u32('#347f9f'), rim = u32('#4f8c42'), dirt = u32('#b48c56');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, t = id[i], r = rampOf[t]; if (!r) continue;
    const k = (y & 255) << 8 | (x & 255), b = BAYER[(y & 3) << 2 | (x & 3)];
    if (isWater(t)) {
      const wob = (N16[k] - .5) * 5; let top = 99; for (let q = 1; q < 13; q++) if (y - q >= 0 && !isWater(id[i - q * W])) { top = q; break; }
      if (top < 9) { px[i] = (quay ? bank : mud)[top < 2 ? 2 : ((x + (top > 4 ? 9 : 0)) % 18 === 0 || top === 5) ? 0 : 1]; continue; }   // embankment face under the north bank
      if (top < 11) { px[i] = top === 9 ? deep : foam; continue; }
      const side = (x > 1 && !isWater(id[i - 2])) || (x < W - 2 && !isWater(id[i + 2])) || (y < H - 2 && !isWater(id[i + 2 * W])); if (side) { px[i] = foam; continue; }
      const v = Math.sin((y + wob * 2.2) * .34 + N64[k] * 9) * .5 + .5, n = v * .55 + N64[k] * .5 + b * .16; px[i] = r[n > .86 ? 3 : n > .66 ? 2 : n > .3 ? 1 : 0]; continue;
    }
    if (t === C.SAND && quay) {   // stone quay: long worn slabs
      const row = y / 11 | 0, sx = x + (row % 2) * 19, slab = (sx / 38 | 0) * 7 + row * 13, joint = y % 11 === 0 || sx % 38 === 0;
      px[i] = joint ? bank[1] : r[N16[k] + b * .3 > .74 ? 3 : WHITE[(slab * 977) & 65535] > .5 ? 2 : 1]; continue;
    }
    const n = N64[k] * .55 + N16[k] * .3 + N8[k] * .15 + b * .12; let tone = n > .62 ? 2 : n > .36 ? 1 : 0; if (n > .74) tone = 3;
    if (t === C.PATH || t === C.SAND) {
      const up = y > 2 ? id[i - 2 * W] : t, up1 = y > 0 ? id[i - W] : t, dn = y < H - 2 ? id[i + W] : t, lf = x > 1 ? id[i - 1] : t, rt = x < W - 1 ? id[i + 1] : t;
      if (up1 !== t && soft[up1] || up !== t && soft[up]) { px[i] = dirt; continue; } if ((lf !== t && soft[lf]) || (rt !== t && soft[rt]) || (dn !== t && soft[dn])) { px[i] = r[0]; continue; }
    } else if (y < H - 1) { const dn = id[i + W]; if (dn === C.PATH || (dn === C.SAND && !quay) || isWater(dn)) { px[i] = rim; continue; } }
    px[i] = r[tone];
  }
  g.putImageData(im, 0, 0);
  for (let ty = 0; ty < map.H; ty++) for (let tx = 0; tx < map.W; tx++) { seed(tx * 7919 + ty * 104729 + 17); for (let i = 0; i < 4; i++) R(); dressTile(g, C, tile(tx, ty), tx * T, ty * T, tx, ty, tile, quay); }
  return cv;
}
function tuft(g, x, y, c, l) { P(g, c, x, y - 2, 1, 3); P(g, c, x + 2, y - 4, 1, 5); P(g, c, x + 4, y - 2, 1, 3); P(g, l, x + 1, y - 3); P(g, l, x + 2, y - 5); P(g, l, x + 4, y - 3); }
function posy(g, x, y, c, eye = '#ffe27a') { P(g, '#4c8f42', x, y + 1, 1, 3); P(g, c, x - 1, y, 3, 1); P(g, c, x, y - 1, 1, 3); P(g, eye, x, y); }
const PETAL = ['#ffffff', '#ffd9e4', '#fff0a0', '#d8c4ff', '#ffb8a8'];
function dressTile(g, C, t, x, y, tx, ty, tile, quay) {
  const at = () => [x + 3 + ri(26), y + 6 + ri(24)], near = n => tile(tx, ty - 1) === n || tile(tx, ty + 1) === n || tile(tx - 1, ty) === n || tile(tx + 1, ty) === n;
  const slabs = (w, h, base, joint, vary, moss) => {
    P(g, base, x, y, T, T);
    for (let yy = 0; yy < T; yy += h) { const gy = (y + yy) / h | 0, off = gy % 2 ? w / 2 : 0; for (let xx = -off; xx < T; xx += w) {
      const ax = Math.max(0, xx), bx = Math.min(T, xx + w); if (bx <= ax) continue; const v = WHITE[((Math.floor((x + xx) / w) * 131 + gy * 977) >>> 0) & 65535];
      P(g, v > .72 ? lite(base, vary) : v < .28 ? dark(base, vary * .55) : base, x + ax, y + yy, bx - ax, h); P(g, lite(base, vary * 1.3), x + ax, y + yy + 1, bx - ax, 1); P(g, joint, x + ax, y + yy, bx - ax, 1); if (xx >= 0) P(g, joint, x + xx, y + yy, 1, h);
      if (v > .9) { line(g, dark(base, .16), x + ax + 3, y + yy + 4, x + Math.min(T - 1, ax + 9), y + yy + h - 3); } } }
    for (let i = 0; i < 5; i++) P(g, R() < .5 ? dark(base, .1) : lite(base, .2), x + ri(31), y + ri(31), 2, 1);
    if (moss) for (let i = 0; i < 4; i++) if (R() < .45) { const mx = ri(26), my = ri(T / h) * h; P(g, '#86a866', x + mx, y + my, 4 + ri(3), 1); P(g, '#9dbd78', x + mx + 1, y + my + 1, 2, 1); }
  };
  if (t === C.PLAZA) slabs(32, 16, '#cfc7b4', '#a79f90', .16, near(C.G) || R() < .3);
  else if (t === C.STONE) slabs(20, 16, '#bdb8ab', '#918d88', .18, true);
  else if (t === C.ROAD) { P(g, '#b3aea8', x, y, T, T); for (let i = 0; i < 16; i++) P(g, pickOf(['#a6a19d', '#bfbab2', '#c8c3ba']), x + ri(30), y + ri(31), 2, 1); if (R() < .16) { const a = ri(20); line(g, '#918c8a', x + a, y + 4, x + a + 6, y + 15); line(g, '#918c8a', x + a + 6, y + 15, x + a + 3, y + 26); } if (tile(tx, ty - 1) !== C.ROAD) { P(g, '#d9d4c8', x, y, T, 3); P(g, '#8f8a88', x, y + 3, T, 1); } if (tile(tx, ty + 1) !== C.ROAD) { P(g, '#8f8a88', x, y + 28, T, 1); P(g, '#d9d4c8', x, y + 29, T, 3); } }
  else if (t === C.BRIDGE) { P(g, '#c9c5b8', x, y, T, T); for (let i = 0; i < T; i += 16) { const v = WHITE[(tx * 37 + ty * 91 + i) & 65535]; P(g, v > .5 ? '#d4d0c2' : '#bfbbae', x + i, y, 16, T); P(g, '#97958e', x + i, y, 1, T); P(g, '#e2ded0', x + i + 1, y, 1, T); } for (let i = 0; i < 8; i++) P(g, '#b1ada2', x + ri(30), y + ri(30), 2, 1); }
  else if (t === C.PATH) { for (let i = 0; i < 4; i++) { const [a, b] = at(); P(g, '#c39c62', a, b, 3, 2); P(g, '#f3dcab', a, b, 2, 1); } if (R() < .3) { const [a, b] = at(); disc(g, '#b9ad9c', a, b, 2.4, 1.6); P(g, '#dcd3c4', a - 1, b - 1, 2, 1); } if (R() < .25) { const [a, b] = at(); tuft(g, a, b, '#6aa552', '#93cc68'); } }
  else if (t === C.SAND && quay) { if (R() < .55) { const [a, b] = at(); P(g, '#7fa565', a, y + (((b - y) / 11 | 0) * 11), 6, 2); P(g, '#9cc07c', a + 1, y + (((b - y) / 11 | 0) * 11), 3, 1); } if (R() < .25) { const [a, b] = at(); tuft(g, a, b, '#5b9a4c', '#8fca68'); } }
  else if (t === C.SAND) { for (let i = 0; i < 3; i++) { const [a, b] = at(); P(g, '#d2b47e', a, b, 2, 1); } }
  else if (t === C.WATER || t === C.LOTUS_WATER) {
    for (let i = 0; i < 2; i++) if (R() < .5) { const [a, b] = at(); P(g, '#a6e0e2', a, b, 5, 1); P(g, '#a6e0e2', a + 2, b + 1, 5, 1); }
    if (t === C.LOTUS_WATER) for (let i = 0; i < 2; i++) if (R() < .42) { const [a, b] = at(), r = 4 + ri(3); disc(g, 'rgba(30,70,96,.35)', a + 1, b + 2, r, r * .55); disc(g, '#3f9560', a, b, r, r * .6); disc(g, '#5fb274', a - 1, b - .6, r * .7, r * .4); poly(g, '#479fa6', [[a, b], [a + r + 1, b - 1], [a + r, b + 2]]); if (R() < .4) { P(g, '#f08cae', a - 3, b - 4, 7, 3); P(g, '#ffc4d4', a - 2, b - 6, 5, 3); P(g, '#fff0c0', a, b - 5, 1, 2); } }
  } else if (t === C.LAV) { for (let row = 0; row < 2; row++) { const by = y + 8 + row * 16; P(g, '#528e50', x, by + 2, T, 6); P(g, '#3d7244', x, by + 6, T, 2); for (let i = 0; i < 6; i++) { const ox = (row % 2 ? 2 : 0) + i * 5 + ri(2), h = 5 + ri(4), w = i % 2 ? 3 : 4; P(g, '#694fb2', x + ox, by + 4 - h, w, h); P(g, pickOf(['#8f6fd4', '#a889e6', '#b89cf0']), x + ox, by + 2 - h, w - 1, Math.max(3, h - 2)); if (R() < .55) P(g, '#dac8ff', x + ox + (i % 2), by + 2 - h, 2, 1); if (R() < .35) tuft(g, x + ri(26), by + 7, '#4e8c4c', '#88c468'); } } }
  else if (t === C.TEA) { for (let row = 0; row < 2; row++) { const by = y + 2 + row * 16; P(g, 'rgba(40,50,70,.2)', x, by + 12, T, 2); P(g, '#3f7c3e', x, by + 2, T, 10); P(g, '#55984a', x, by, T, 8); for (let i = 0; i < 9; i++) { const a = x + i * 4 - 1; disc(g, '#6cb254', a + 1, by + 2 + ri(3), 2, 1.6); if (R() < .6) P(g, '#b4dd76', a + 1, by + ri(3), 2, 1); } } }
  else if (t === C.WILDFLOWER) { for (let i = 0; i < 2; i++) tuft(g, ...at(), '#559a48', '#9ad66f'); for (let i = 0; i < 5; i++) posy(g, ...at(), pickOf(PETAL)); }
  else if (t === C.GARDEN) { if (quay && tile(tx, ty) === C.GARDEN && tx < 10 && ty > 12 && ty < 20) for (let i = 0; i < 3; i++) { const [a, b] = at(); disc(g, '#3f8446', a, b, 5, 4); disc(g, '#5aa154', a - 1, b - 1, 3, 2); disc(g, '#e04a5c', a + 1, b - 1, 2, 2); P(g, '#ff9aa0', a, b - 2); } else { tuft(g, ...at(), '#559a48', '#9ad66f'); if (R() < .4) posy(g, ...at(), pickOf(PETAL)); } }
  else if (t === C.BAMBOO_FLOOR) { for (let i = 0; i < 5; i++) { const [a, b] = at(); line(g, pickOf(['#c9c27a', '#b3b468', '#8fb35e']), a, b, a + 4, b + ri(3) - 1); } }
  else if (t === C.FOREST) { for (let i = 0; i < 3; i++) tuft(g, ...at(), '#356f40', '#6fb268'); for (let i = 0; i < 2; i++) P(g, '#8a7a50', ...at(), 2, 1); }
  else if (t === C.G || t === C.HILL || t === C.ORCHARD) {
    const c = t === C.HILL ? '#62a546' : '#58984a', l = t === C.HILL ? '#bfe886' : '#a8dd7a'; for (let i = 0; i < 2; i++) if (R() < .7) tuft(g, ...at(), c, l);
    if (R() < .2) { const [a, b] = at(); for (let i = 0; i < 3; i++) posy(g, a + ri(9) - 4, b + ri(7) - 3, pickOf(PETAL)); }
    if (R() < .06) { const [a, b] = at(); groundShadow(g, a + 1, b + 2, 5, 2, .2); disc(g, '#a3a39c', a, b, 4, 2.6); disc(g, '#c4c2b6', a - 1, b - 1, 2.4, 1.2); }
    if (R() < .1) { const [a, b] = at(); for (let i = 0; i < 5; i++) tuft(g, a + i * 3 - 6, b + (i % 2) * 2, c, l); }
  }
  // grass creeping over the edge of anything paved
  const paved = t === C.PLAZA || t === C.STONE || t === C.ROAD, green = n => n === C.G || n === C.GARDEN || n === C.WILDFLOWER || n === C.HILL;
  if (paved) { if (green(tile(tx, ty - 1))) for (let i = 0; i < 4; i++) if (R() < .7) { const a = x + i * 8 + ri(5); P(g, '#74b758', a, y, 5, 2); P(g, '#5fa24c', a + 1, y + 2, 2, 1); } if (green(tile(tx, ty + 1))) for (let i = 0; i < 4; i++) if (R() < .75) tuft(g, x + i * 8 + ri(4), y + 32, '#5fa24c', '#9dd573'); if (green(tile(tx - 1, ty))) for (let i = 0; i < 4; i++) if (R() < .6) P(g, '#74b758', x, y + i * 8 + ri(5), 2, 4); if (green(tile(tx + 1, ty))) for (let i = 0; i < 4; i++) if (R() < .6) P(g, '#74b758', x + 30, y + i * 8 + ri(5), 2, 4); }
}
// long afternoon shadow a house throws on the ground to its right
function houseShadow(g, x, y, w, h) { const X = x * T, Y = y * T, W = w * T, H = h * T; poly(g, 'rgba(40,36,78,.22)', [[X + W - 2, Y + 14], [X + W + 18, Y + 34], [X + W + 18, Y + H + 4], [X + W - 2, Y + H + 4]]); P(g, 'rgba(40,36,78,.2)', X - 3, Y + H - 1, W + 4, 5); }

// ================================================================ trees
const LEAF = { green: ['#2f6b46', '#3f8550', '#56a058', '#76bb62', '#a2d575'], deep: ['#27593f', '#34714a', '#478a50', '#62a55a', '#8cc268'], pine: ['#23504a', '#2f6754', '#3f7f5c', '#579a66', '#80b874'], pink: ['#b4587e', '#d67a9a', '#f09cb4', '#fcc0cc', '#ffe4e6'], gold: ['#b4782a', '#d79a34', '#efbb44', '#fbd462', '#fff0a2'], willow: ['#3d7a48', '#559652', '#74b25c', '#98cb6c', '#c4e58c'] };
function foliage(g, ramp, masses, dens = 1, r = 5) {
  for (const [x, y, rx, ry] of masses) disc(g, ramp[0], x, y + 1, rx, ry);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, rx, ry] of masses) { x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); }
  const clumps = [];
  for (const [x, y, rx, ry] of masses) for (let i = 0; i < rx * ry * .13 * dens; i++) {
    const a = R() * 6.283, d = Math.sqrt(R()), cx = x + Math.cos(a) * d * (rx - 2), cy = y + Math.sin(a) * d * (ry - 2);
    const local = (-(cx - x) / rx * .45 - (cy - y) / ry) * .5 + .5, whole = 1 - ((cy - y0) / (y1 - y0) * .75 + (cx - x0) / (x1 - x0) * .25); clumps.push([local * .62 + whole * .42 + (R() - .5) * .16, cx, cy]);
  }
  clumps.sort((p, q) => p[0] - q[0]);
  for (const [v, cx, cy] of clumps) {
    const t = Math.max(0, Math.min(3, Math.floor(v * 4.4 - .3))), q = r * (.7 + R() * .5); disc(g, ramp[t], cx, cy, q, q * .72); if (t < 4) disc(g, ramp[t + 1], cx - q * .3, cy - q * .28, q * .5, q * .3);
    for (let i = 0; i < 3; i++) { const a = R() * 6.283; P(g, ramp[t], cx + Math.cos(a) * (q + .6), cy + Math.sin(a) * (q * .72 + .6)); } if (t > 0) P(g, ramp[t - 1], cx + q * .4, cy + q * .4, 2, 1);
  }
}
function trunk(g, x, y0, y1, w, c = '#7a5238') { poly(g, c, [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2 + 1, y1 - 5], [x + w / 2 + 4, y1], [x - w / 2 - 4, y1], [x - w / 2 - 1, y1 - 5]]); P(g, lite(c, .22), x - w / 2 + 1, y0, Math.max(1, w * .25), y1 - y0 - 4); P(g, dark(c, .32), x + w / 2 - Math.max(1, w * .3), y0, Math.max(1, w * .3), y1 - y0 - 3); for (let y = y0 + 4; y < y1 - 4; y += 6) P(g, dark(c, .25), x - w / 4 + (y % 3), y, Math.max(1, w * .3), 1); }
function plant(w, h, sx, draw) { const cv = mk(w, h), g = cv.getContext('2d'); draw(g); outline(cv, .55, [34, 40, 52]); const out = mk(w, h), o = out.getContext('2d'); groundShadow(o, w / 2 + 2, h - 5, sx, sx * .32, .26); o.drawImage(cv, 0, 0); return out; }
const roundMass = [[38, 34, 24, 19], [23, 40, 15, 13], [53, 40, 15, 13], [38, 22, 17, 14]];
const TREE = {
  round: () => plant(76, 92, 24, g => { trunk(g, 38, 46, 87, 8); line(g, '#7a5238', 38, 56, 27, 46, 3); line(g, '#7a5238', 38, 56, 49, 46, 3); foliage(g, LEAF.green, roundMass); }),
  osmanthus: () => plant(76, 92, 24, g => { trunk(g, 38, 46, 87, 7, '#7d6250'); foliage(g, LEAF.deep, roundMass); for (let i = 0; i < 46; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 23, x = 38 + Math.cos(a) * d, y = 32 + Math.sin(a) * d * .75; P(g, '#f2a83a', x, y, 3, 2); P(g, '#ffd968', x, y - 1, 2, 2); } }),
  orange: () => plant(76, 92, 24, g => { trunk(g, 38, 46, 87, 7); foliage(g, LEAF.deep, roundMass); for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 7 + (i % 4) * 5, x = 38 + Math.cos(a) * d, y = 35 + Math.sin(a) * d * .72; disc(g, '#d8662a', x, y, 3, 3); disc(g, '#ff9a3c', x - .5, y - .5, 2.2, 2.2); P(g, '#ffd794', x - 1, y - 2); } for (let i = 0; i < 7; i++) P(g, '#fffdf2', 18 + ri(40), 18 + ri(30), 2, 2); }),
  peach: () => plant(76, 90, 22, g => { trunk(g, 38, 46, 85, 7, '#6f4c46'); line(g, '#6f4c46', 38, 58, 24, 44, 3); line(g, '#6f4c46', 38, 54, 52, 42, 3); foliage(g, LEAF.pink, [[38, 32, 23, 17], [22, 38, 14, 11], [54, 37, 14, 11], [39, 20, 15, 11]]); for (let i = 0; i < 12; i++) P(g, '#8fc06a', 18 + ri(42), 24 + ri(24), 2, 1); }),
  ginkgo: () => plant(76, 96, 23, g => { trunk(g, 38, 50, 91, 7, '#8a6a4c'); foliage(g, LEAF.gold, [[38, 42, 22, 16], [38, 28, 18, 14], [38, 15, 11, 10], [24, 45, 12, 10], [52, 45, 12, 10]]); }),
  pine: () => plant(64, 104, 18, g => { trunk(g, 32, 74, 99, 7, '#6b4a3a'); for (const [y, w, h] of [[84, 27, 22], [68, 23, 22], [52, 19, 21], [36, 15, 20], [22, 10, 18]]) { const r = LEAF.pine; poly(g, r[0], [[32, y - h - 5], [32 + w, y], [32 - w, y]]); for (let i = -w; i < w; i += 5) { const up = Math.abs(i) / w; poly(g, r[1], [[32 + i, y - 2], [32 + i + 6, y - 2], [32 + i + 3, y + 4 - up * 2]]); line(g, r[2 + (i < 0 ? 1 : 0)], 32 + i * .3, y - h * (1 - up) * .8 - 3, 32 + i + 2, y - 2, 2); } for (let i = 0; i < w * .5; i++) P(g, r[4], 32 - R() * w * .7, y - 4 - R() * h * .35, 2, 1); } }),
  willow: () => plant(92, 100, 26, g => {
    trunk(g, 46, 40, 95, 9, '#6f5a48'); line(g, '#6f5a48', 46, 52, 30, 34, 4); line(g, '#6f5a48', 46, 50, 62, 32, 4); foliage(g, LEAF.willow, [[46, 24, 28, 15], [28, 32, 17, 12], [64, 32, 17, 12], [46, 14, 17, 10]]);
    for (let i = 0; i < 26; i++) { const x = 8 + i * 3, e = Math.abs(x - 46) / 38, y0 = 22 + e * 16, len = 28 + WHITE[i * 331] * 24 - (Math.abs(x - 46) < 8 ? 14 : 0), c = LEAF.willow[1 + (i % 3)]; for (let y = 0; y < len; y++) { const s = Math.round(Math.sin(y * .12 + i) * 1.2 + (x - 46) * .0016 * y); P(g, y % 5 === 0 ? LEAF.willow[4] : c, x + s, y0 + y, y % 3 ? 1 : 2, 1); } } }),
  bamboo: () => plant(84, 104, 24, g => { for (const [x, top, lean] of [[22, 26, -3], [31, 10, -1], [39, 18, 1], [48, 6, 2], [56, 22, 4]]) { for (let y = top; y < 99; y++) { const t = (y - top) / (99 - top), q = x + lean * (1 - t) * 1.6; P(g, '#4f9a52', q, y, 4, 1); P(g, '#86c768', q, y, 1, 1); P(g, '#37784a', q + 3, y, 1, 1); if ((y - top) % 13 === 0) { P(g, '#b8dc8c', q, y, 4, 1); P(g, '#2f6844', q, y + 1, 4, 1); } } for (let i = 0; i < 8; i++) { const y = top + 2 + i * 6, s = i % 2 ? 1 : -1, bx = x + lean * 1.4 + 2; for (let j = 0; j < 3; j++) { const c = pickOf(LEAF.willow.slice(1)); line(g, c, bx + s * 3, y + j, bx + s * (9 + j * 2), y + j * 3 - 1, 2); P(g, c, bx + s * (11 + j * 2), y + j * 3); } } } }),
  banyan: () => plant(128, 124, 42, g => { trunk(g, 64, 62, 119, 18, '#78604e'); line(g, '#78604e', 64, 80, 38, 56, 6); line(g, '#78604e', 64, 78, 90, 54, 6); for (const x of [46, 52, 76, 84]) line(g, '#8f7660', x, 58, x + 1, 100); foliage(g, LEAF.green, [[64, 44, 40, 24], [34, 50, 26, 18], [95, 50, 26, 18], [48, 28, 24, 18], [80, 28, 24, 18], [64, 18, 22, 14]], .9, 6); }),
  big: () => plant(184, 180, 58, g => { trunk(g, 92, 92, 174, 24, '#7c5d48'); line(g, '#7c5d48', 92, 118, 52, 80, 9); line(g, '#7c5d48', 92, 114, 132, 78, 9); line(g, '#7c5d48', 92, 104, 92, 70, 9); foliage(g, LEAF.deep, [[92, 64, 56, 34], [48, 72, 36, 25], [138, 72, 36, 25], [64, 40, 34, 24], [118, 40, 34, 24], [92, 25, 32, 19]], .85, 7); for (let i = 0; i < 170; i++) { const a = R() * 6.283, d = Math.sqrt(R()), x = 92 + Math.cos(a) * d * 74, y = 55 + Math.sin(a) * d * 42; P(g, '#ee9f34', x, y, 3, 2); P(g, '#ffdc70', x, y - 1, 2, 2); } for (const [x, y] of [[60, 96], [120, 98], [104, 90]]) { P(g, '#d83a3e', x, y, 3, 12); P(g, '#ff7a6a', x, y, 1, 12); } }),   // red wish ribbons
  bush: () => plant(44, 42, 17, g => { foliage(g, LEAF.deep, [[22, 24, 17, 12], [14, 27, 10, 8], [30, 27, 10, 8]]); for (let i = 0; i < 12; i++) { const x = 8 + ri(28), y = 14 + ri(18); P(g, '#ffffff', x - 1, y, 3, 1); P(g, '#ffffff', x, y - 1, 1, 3); P(g, '#ffe9a0', x, y); } }),
};
const treeCache = {};
function tree(kind, n = 0) { const v = kind === 'big' ? 0 : Math.abs(n) % 4, k = kind + v; if (!treeCache[k]) { seed(kind.length * 977 + kind.charCodeAt(0) * 31 + v * 7151 + 5); for (let i = 0; i < 5; i++) R(); treeCache[k] = TREE[kind](); } return treeCache[k]; }

// ================================================================ houses: white walls, black tiles, horse-head gables
const SIGNS = { 'QINGHE MIDDLE SCHOOL': '清河中学', 'SU\'S SHOP': '苏记杂货', 'QINGHE TOWN CINEMA': '清河电影院', 'PHOTO': '人民照相馆', 'NEW CHINA BOOKSTORE': '新华书店', 'PEOPLE\'S DEPARTMENT STORE': '人民百货大楼', 'QINGHE POST OFFICE': '清河邮电局', 'MAGGIE\'S TAYLOR': '美琪裁缝店', 'QINGHE FLOWER SHOP': '清河花店', 'RED STAR BARBER': '红星理发店', 'SILVER SOUND CASSETTES': '银声音像', 'SPRING BREEZE TEAHOUSE': '春风茶馆', BOOKS: '图书', POST: '邮电', TAYLOR: '裁缝', FLOWERS: '鲜花', TEA: '热茶' };
function tiles(g, x, y, w, h, tint, inset = 0) {   // black barrel tiles running down the slope
  const c = mix('#59626e', tint, .22), d = dark(c, .34), l = lite(c, .2);
  for (let i = 0; i < h; i++) { const s = Math.round(inset * (1 - i / h)), t = i / h; P(g, mix(lite(c, .06), dark(c, .12), t), x + s, y + i, w - s * 2, 1); }
  for (let a = x + 1; a < x + w - 1; a += 6) for (let i = 0; i < h; i++) { const s = inset * (1 - i / h); if (a < x + s || a + 4 > x + w - s) continue; P(g, d, a, y + i); P(g, l, a + 2, y + i); P(g, lite(c, .1), a + 3, y + i); if ((i + (a / 6 | 0) * 3) % 7 === 0) P(g, d, a + 2, y + i, 3, 1); }
  for (let i = 0; i < w * h / 420; i++) { const my = 4 + ri(Math.max(1, h - 8)), q = Math.ceil(inset * (1 - my / h)) + 6; P(g, pickOf(['#7d9a62', '#92ad72', '#707c78']), x + q + ri(w - q * 2), y + my, 3, 1); }
  for (let a = x + 1; a < x + w - 2; a += 6) { P(g, dark(c, .5), a, y + h, 6, 2); disc(g, l, a + 3, y + h + 1, 2, 2); P(g, d, a + 3, y + h + 1); }   // round eave ends
}
function ridge(g, x, y, w, tint) { const c = dark(mix('#59626e', tint, .18), .3); P(g, c, x + 3, y, w - 6, 5); P(g, lite(c, .24), x + 3, y, w - 6, 1); for (let a = x + 6; a < x + w - 6; a += 4) P(g, lite(c, .12), a, y + 2, 2, 2); for (const s of [0, 1]) { const e = s ? x + w - 1 : x; poly(g, c, [[e, y - 6], [e + (s ? -3 : 3), y - 6], [e + (s ? -11 : 11), y + 5], [e + (s ? -2 : 2), y + 5]]); } disc(g, c, x + w / 2, y - 1, 6, 4); P(g, lite(c, .3), x + w / 2 - 2, y - 3, 4, 1); }
function gable(g, x, top, bottom, right, wall) {   // stepped horse-head wall
  const steps = 3, h = (bottom - top) / steps, w = 9;
  for (let i = steps - 1; i >= 0; i--) { const y = top + i * h, q = x; P(g, wall, q, y + 4, w, bottom - y - 4); P(g, dark(wall, .14), right ? q : q + w - 2, y + 4, 2, h); }
  for (let i = 0; i < steps; i++) { const y = Math.round(top + i * h); P(g, '#3f4650', x - 2, y + 1, w + 4, 4); P(g, '#6c7682', x - 2, y, w + 4, 1); P(g, '#2c323c', x - 2, y + 5, w + 4, 1); P(g, '#3f4650', right ? x + w + 1 : x - 4, y - 2, 3, 4); P(g, '#6c7682', right ? x + w + 2 : x - 4, y - 3, 2, 1); }
}
function lattice(g, x, y, w, h, o = {}) { const f = o.frame || '#6b4232', d = dark(f, .35); P(g, d, x - 2, y - 2, w + 4, h + 4); P(g, f, x - 1, y - 1, w + 2, h + 2); P(g, o.pane || '#bcdcd8', x, y, w, h); P(g, '#e6f4ea', x, y, w, 2); poly(g, '#dceee6', [[x + 2, y + h], [x + w * .55, y], [x + w * .8, y], [x + w * .3, y + h]]); if (o.goods) o.goods(g, x, y, w, h); P(g, f, x + w / 2 - 1, y, 2, h); for (const q of [.25, .75]) P(g, f, x + w * q, y, 1, h); P(g, f, x, y + h * .3, w, 1); P(g, f, x, y + h * .68, w, 1); P(g, lite(f, .25), x - 1, y - 1, w + 2, 1); P(g, '#a9a69c', x - 3, y + h + 2, w + 6, 2); P(g, '#7e7c78', x - 3, y + h + 4, w + 6, 1); }
function door(g, cx, y, w, h, c, couplets) {
  P(g, '#3a2630', cx - w / 2 - 3, y - 4, w + 6, h + 4); P(g, '#8a5a40', cx - w / 2 - 3, y - 4, w + 6, 3); P(g, c, cx - w / 2, y, w, h); P(g, dark(c, .4), cx - 1, y, 2, h);
  for (const s of [0, 1]) { const x = cx - w / 2 + s * w / 2 + 2, q = w / 2 - 4; P(g, dark(c, .28), x, y + 3, q, h * .42); P(g, lite(c, .2), x, y + 3, q, 1); for (let i = 2; i < q; i += 3) P(g, lite(c, .1), x + i, y + 4, 1, h * .42 - 2); P(g, dark(c, .22), x, y + h * .55, q, h * .32); P(g, lite(c, .18), x, y + h * .55, q, 1); } disc(g, '#e2b858', cx - 4, y + h * .5, 1.5); disc(g, '#e2b858', cx + 3, y + h * .5, 1.5);
  if (couplets) { for (const s of [-1, 1]) { const x = cx + s * (w / 2 + 8) - 3; P(g, '#b82c34', x - 1, y, 8, h - 8); P(g, '#e2483f', x, y + 1, 6, h - 10); for (let i = 0; i < 4; i++) { P(g, '#4a1c20', x + 1, y + 3 + i * 7, 4, 1); P(g, '#4a1c20', x + 2, y + 4 + i * 7, 2, 3); P(g, '#4a1c20', x + 1, y + 6 + i * 7, 4, 1); } } P(g, '#e2483f', cx - 12, y - 9, 24, 6); for (let i = 0; i < 4; i++) P(g, '#4a1c20', cx - 10 + i * 6, y - 8, 3, 4); }
  P(g, '#c8c4b6', cx - w / 2 - 6, y + h - 2, w + 12, 4); P(g, '#96938c', cx - w / 2 - 6, y + h + 1, w + 12, 1);
}
function lantern(g, x, y, r = 6) { P(g, '#4a3030', x, y - 6, 1, 5); P(g, '#f0c050', x - 3, y - 2, 7, 2); disc(g, '#c42c34', x, y + r * .8, r, r * .85); disc(g, '#ec4a40', x - .5, y + r * .7, r - 1.5, r * .7); for (const q of [-2.5, 0, 2.5]) P(g, '#c42c34', x + q, y + 1, 1, r * 1.4); P(g, '#ffb08a', x - r * .5, y + 3, 1, 3); P(g, '#f0c050', x - 3, y + r * 1.6, 7, 2); P(g, '#e8a83c', x - 1, y + r * 1.6 + 2, 1, 5); P(g, '#e8a83c', x + 1, y + r * 1.6 + 2, 1, 4); }
function signBoard(g, text, cx, y, size, bg, fg) { const w = [...text].length * (size + 3) + 11; P(g, '#3a2426', cx - w / 2 - 2, y - 2, w + 4, size + 9); P(g, bg, cx - w / 2, y, w, size + 5); P(g, lite(bg, .22), cx - w / 2, y, w, 1); P(g, '#d9a945', cx - w / 2 + 1, y + 1, 1, size + 3); P(g, '#d9a945', cx + w / 2 - 2, y + 1, 1, size + 3); hanzi(g, text, cx - w / 2 + 7, y + 2, size, fg, { gap: 3, weight: 'bold' }); }
// returns { cv, lights: [[x, y, kind]], chimney } in canvas pixels; the canvas bottom sits on the house's front line
function house(w, d, st, n = 0) {
  seed(w * 101 + d * 577 + n * 7919 + 3); for (let i = 0; i < 4; i++) R();
  const M = 14, EX = 34, wv = w * T, cv = mk(wv + M * 2, (d + 1) * T + EX), g = cv.getContext('2d'), H = cv.height, L = M, Rr = M + wv, cx = M + wv / 2, lights = [], shop = !!st.sign, shrine = st.style === 'shrine', school = /SCHOOL/.test(st.sign || '');
  const wall = shrine ? '#eec46c' : school ? '#f3ead6' : mix(st.wall || '#efe7d6', '#f8f4e8', .6), wh = 56, two = d >= 3, up = two ? 40 : 0, roofTop = 13, wallTop = H - wh, roofBot = wallTop - up - (two ? 10 : 0), tint = st.roof || '#59626e';
  const plaster = (y, h) => { P(g, wall, L, y, wv, h); P(g, 'rgba(58,48,92,.26)', L, y, wv, 5); P(g, 'rgba(58,48,92,.12)', L, y + 5, wv, 3); for (let i = 0; i < wv / 9; i++) { const x = L + ri(wv), q = 4 + ri(12); P(g, 'rgba(92,96,112,.11)', x, y + 5, 2 + ri(3), q); } for (let i = 0; i < wv / 46; i++) { const x = L + 12 + ri(wv - 30), yy = y + 14 + ri(Math.max(1, h - 28)); for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) if (R() < .75) { P(g, '#b98a72', x + q * 6 + (r % 2) * 3, yy + r * 3, 5, 2); } } };
  const zhSign = shop ? SIGNS[st.sign] || st.sign : '', signSize = shop ? Math.min(16, Math.floor((wv - 34) / [...zhSign].length) - 3) : 0, signW = [...zhSign].length * (signSize + 3) + 15;
  // upper storey
  if (two) {
    plaster(roofBot, up + 6); if (school) { for (let x = L; x < Rr; x += 1) P(g, '#c9664e', x, roofBot + up - 2, 1, 4); }
    for (let x = L + 22; x < Rr - 30; x += 34) { if (shop && Math.abs(x + 9 - cx) < signW / 2 + 12) continue; lattice(g, x, roofBot + 11, 18, 17, { frame: school ? '#3f7a6a' : '#6b4232' }); lights.push([x + 9, roofBot + 20, 'win']); }
    if (school) { disc(g, '#c43a38', cx, roofBot + 13, 9.5); const s = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.2 : 7.6; s.push([cx + .5 + Math.cos(a) * r, roofBot + 13.5 + Math.sin(a) * r]); } poly(g, '#ffd75e', s); }
  }
  // main roof
  if (shrine || st.style === 'tile') { const e = 9; tiles(g, L - e, roofTop + 5, wv + e * 2, roofBot - roofTop - 5, tint, 22); for (const s of [0, 1]) { const x = s ? Rr + e : L - e, k = s ? 1 : -1; poly(g, dark(mix('#59626e', tint, .2), .3), [[x - k * 12, roofBot - 2], [x + k * 4, roofBot - 10], [x + k * 5, roofBot - 6], [x - k * 2, roofBot + 3]]); } ridge(g, L + 12, roofTop, wv - 24, tint); }
  else { tiles(g, L - 3, roofTop + 5, wv + 6, roofBot - roofTop - 5, tint); ridge(g, L + 4, roofTop, wv - 8, tint); }
  // lower storey
  if (two) { plaster(wallTop, wh); tiles(g, L - 5, wallTop - 9, wv + 10, 10, tint); } else plaster(wallTop + 1, wh - 1);
  if (!shrine && st.style !== 'tile') { gable(g, L - 5, roofTop + 1, two ? roofBot + 8 : wallTop + 5, false, wall); gable(g, Rr - 4, roofTop + 1, two ? roofBot + 8 : wallTop + 5, true, wall); }
  P(g, '#8d9090', L, H - 8, wv, 8); P(g, '#b4b5ae', L, H - 8, wv, 1); for (let x = L + 3; x < Rr; x += 15) P(g, '#6c7074', x, H - 7, 1, 7); for (let i = 0; i < w * 2; i++) P(g, '#85a866', L + ri(wv - 5), H - 2 - ri(3), 4, 2);
  const post = shrine ? '#c23a36' : '#70452f'; for (const x of [L, Rr - 5]) { P(g, post, x, wallTop + (two ? 4 : 5), 5, wh - 13); P(g, lite(post, .25), x, wallTop + 5, 1, wh - 14); P(g, '#a9aaa2', x - 1, H - 10, 7, 4); }
  if (shrine) for (const q of [.3, .7]) P(g, post, L + wv * q - 2, wallTop + 5, 5, wh - 13);
  // windows
  const wy = H - 42; const goods = shop && !school ? (gg, x, y, q, h) => { for (let i = 0; i < 4; i++) { P(gg, pickOf(['#e0524a', '#f2b845', '#4f9a78', '#f7efdc', '#5f86b8']), x + 1 + i * (q / 4), y + h * .42, q / 4 - 1, h * .26); P(gg, pickOf(['#e0524a', '#f2b845', '#4f9a78', '#b98ad0', '#5f86b8']), x + 1 + i * (q / 4), y + h * .74, q / 4 - 1, h * .24); } } : null;
  const small = w <= 4, doorW = shop && !school ? 34 : 28, clear = doorW / 2 + (small ? (shop ? 5 : 14) : shop ? 18 : 24), ww = small && !shop ? 18 : shop ? 26 : 20, spots = []; for (let x = L + (small ? 12 : 14); x + ww < cx - clear; x += ww + 18) spots.push(x); for (const x of spots.slice()) spots.push(2 * cx - x - ww);
  for (const x of spots) {
    lattice(g, x, wy, ww, 20, { goods, frame: school ? '#3f7a6a' : shrine ? '#a33a30' : '#6b4232' }); lights.push([x + ww / 2, wy + 10, 'win']);
    if (st.deco === 'flowers') { P(g, '#a8593c', x + 1, wy + 26, ww - 2, 6); P(g, '#c97a54', x + 1, wy + 26, ww - 2, 1); for (let i = 0; i < ww - 2; i += 4) { disc(g, '#5aa154', x + 3 + i, wy + 25, 2, 2); P(g, pickOf(['#f0566a', '#ffd05c', '#ff9ab0', '#fff4e4']), x + 2 + i, wy + 22 + (i % 3), 2, 2); } }
  }
  if (st.deco === 'peppers') for (const s of [-1, 1]) { const x = cx + s * (wv / 2 - 8); line(g, '#8a6a48', x, wy - 8, x, wy - 4); for (let i = 0; i < 6; i++) { P(g, s < 0 ? '#d63a34' : '#f0b83c', x - 3 + (i % 2) * 3, wy - 4 + i * 3, 3, 4); P(g, s < 0 ? '#ff7a5c' : '#ffe08a', x - 3 + (i % 2) * 3, wy - 4 + i * 3); } }
  door(g, cx, H - 45, doorW, 42, shrine ? '#a8322e' : st.door || '#6b4420', !shop && !shrine);
  if (st.awning) { const [a, b] = [mix(st.awning[0], '#d8d0c0', .12), st.awning[1]], y = wallTop + 4; P(g, 'rgba(48,40,80,.25)', L + 4, y + 15, wv - 8, 4); for (let x = L + 4, i = 0; x < Rr - 4; x += 9, i++) { const q = Math.min(9, Rr - 4 - x), c = i % 2 ? b : a; P(g, c, x, y, q, 13); P(g, lite(c, .2), x, y, q, 1); P(g, dark(c, .14), x, y + 9, q, 4); disc(g, dark(c, .14), x + q / 2 - .5, y + 13, q / 2 - .5, 2.6); } }
  if (shop) { signBoard(g, zhSign, cx, two ? wallTop - 22 : wallTop - 16, signSize, st.signBg || (school ? '#fbf6e8' : '#7c2a2c'), st.signFg || (school ? '#b3202a' : '#ffe08a')); }
  if (shrine) signBoard(g, '清音寺', cx, wallTop - 15, 14, '#2e3a5c', '#ffdc78');
  if (st.hangSign) { const zh = SIGNS[st.hangSign] || st.hangSign, x = Rr - 22, y = wallTop + 13; P(g, '#3a2426', x - 1, y - 4, 1, 4); P(g, '#3a2426', x - 1, y, 18, 33); P(g, '#fbf3dc', x, y + 1, 16, 31); hanzi(g, zh, x + 1, y + 3, 14, '#b3202a', { vertical: true, gap: 0, weight: 'bold' }); }
  if (st.lanterns || shrine) for (const s of [-1, 1]) { const x = cx + s * (doorW / 2 + 12), y = wallTop + (st.awning ? 22 : 12); lantern(g, x, y); lights.push([x, y + 5, 'fire']); }
  if (st.flag) { P(g, '#b9bcc0', Rr - 26, 0, 2, roofBot); P(g, '#e0e2e4', Rr - 26, 0, 1, roofBot); P(g, '#dd3038', Rr - 24, 2, 22, 14); P(g, '#b8222c', Rr - 10, 3, 3, 13); P(g, '#ffd84a', Rr - 22, 4, 3, 3); P(g, '#ffd84a', Rr - 17, 3); P(g, '#ffd84a', Rr - 16, 6); }
  let chimney = null; if (!shop && !shrine) { const x = Rr - 34, y = roofTop + 4; P(g, '#a8664e', x, y - 10, 13, 18); P(g, '#c98568', x, y - 10, 3, 18); P(g, '#8a4c3c', x - 1, y - 12, 15, 4); for (let i = 0; i < 4; i++) P(g, '#8a4c3c', x, y - 6 + i * 4, 13, 1); chimney = [x + 6, y - 13]; }
  outline(cv, .6, [44, 34, 56]); return { cv, lights, chimney, margin: M };
}

// ================================================================ props
const prop = (w, h, draw, o = {}) => () => { const cv = mk(w, h), g = cv.getContext('2d'); draw(g); outline(cv, .6, [48, 32, 50]); if (o.flat) return cv; const out = mk(w, h), q = out.getContext('2d'); groundShadow(q, w / 2, h - 3, o.sw || w * .44, o.sh || 3, .24); q.drawImage(cv, 0, 0); return out; };
const wheel = (g, x, y, r) => { for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; P(g, '#3a3440', x + Math.cos(a) * r, y + Math.sin(a) * r); } for (let i = 0; i < 4; i++) { const a = i * .785; line(g, '#c9ccd4', x - Math.cos(a) * (r - 1), y - Math.sin(a) * (r - 1), x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1)); } disc(g, '#6c6874', x, y, 1.4); };
const hen = (c, peck) => prop(22, 20, g => { poly(g, dark(c, .3), [[3, 5], [8, 9], [5, 13]]); poly(g, c, [[2, 7], [7, 9], [6, 13]]); disc(g, c, 10, 12, 6, 4.4); disc(g, dark(c, .2), 9, 12, 3.4, 2.4); const hx = peck ? 18 : 16, hy = peck ? 14 : 7; line(g, c, 14, 11, hx - 1, hy, 4); disc(g, c, hx, hy, 2.6); P(g, '#e0403c', hx - 1, hy - 4, 3, 2); P(g, '#e0403c', hx + 1, hy + 2, 1, 2); P(g, '#f2a83a', hx + 2, hy, 2, 1); P(g, '#2a2030', hx + 1, hy - 1); P(g, '#e09a3a', 8, 16, 1, 3); P(g, '#e09a3a', 11, 16, 1, 3); }, { sw: 7, sh: 2 });
const PROPS = {
  hen: hen('#d88a4a', false), hen_b: hen('#d88a4a', true), hen2: hen('#f5ecdc', false), hen2_b: hen('#f5ecdc', true),
  duck: prop(24, 18, g => { disc(g, '#fbf6ea', 11, 11, 8, 4.6); poly(g, '#fbf6ea', [[1, 5], [6, 8], [5, 13]]); disc(g, '#e2dccf', 10, 11, 4, 2.4); P(g, '#fbf6ea', 15, 4, 3, 7); disc(g, '#fbf6ea', 17, 4, 3); P(g, '#f2a03a', 20, 4, 3, 2); P(g, '#2a2030', 18, 3); P(g, '#b9e8ea', 2, 16, 18, 1); }, { flat: 1 }),
  bicycle: prop(54, 40, g => { wheel(g, 12, 27, 10); wheel(g, 41, 27, 10); const c = '#2c3038', l = '#59606e'; line(g, c, 12, 27, 21, 13, 2); line(g, c, 21, 13, 37, 13, 2); line(g, l, 21, 12, 37, 12); line(g, c, 37, 13, 26, 27, 2); line(g, c, 21, 13, 26, 27, 2); line(g, c, 26, 27, 12, 27, 2); line(g, c, 41, 27, 36, 8, 2); line(g, '#d4d8de', 36, 8, 31, 6, 2); P(g, '#6a4232', 16, 9, 9, 3); P(g, '#8a5c44', 16, 9, 9, 1); P(g, '#b9bcc4', 4, 14, 13, 2); disc(g, '#d8b050', 26, 27, 3); P(g, '#ece4d0', 37, 13, 8, 2); P(g, '#e0c060', 33, 4, 2, 2); }, { sw: 23 }),
  vat: prop(36, 36, g => { disc(g, '#6f4a3c', 18, 20, 15, 13); disc(g, '#94654c', 15, 19, 10, 10); P(g, '#b98464', 8, 14, 3, 9); disc(g, '#52342e', 18, 10, 14, 5); disc(g, '#5fb2c2', 18, 11, 11, 3.4); P(g, '#c4ecec', 12, 10, 6, 1); disc(g, '#4c9a5c', 23, 11, 3, 1.5); for (let i = 0; i < 6; i++) P(g, '#c29a52', 9 + i * 3, 22 + (i % 2), 2, 1); }),
  coal: prop(38, 30, g => { for (const [x, y] of [[4, 18], [15, 18], [26, 18], [9, 9], [20, 9]]) { P(g, '#3c3842', x, y, 10, 8); disc(g, '#5a5562', x + 4.5, y, 5, 2); for (const q of [2, 5, 7]) P(g, '#2a2630', x + q, y - (q === 5 ? 1 : 0)); } }),
  trays: prop(64, 40, g => { for (const x of [4, 57]) P(g, '#a9825a', x, 12, 3, 26); P(g, '#a9825a', 2, 26, 60, 2); for (const [x, y, c] of [[17, 12, '#6a9a4c'], [45, 13, '#8aa850'], [31, 26, '#5d8a48']]) { disc(g, '#b98f55', x, y, 15, 6.4); disc(g, '#dcb878', x, y - 1, 14, 5.4); disc(g, c, x, y - 1, 11.5, 4); for (let i = 0; i < 16; i++) P(g, pickOf([dark(c, .25), lite(c, .25)]), x - 9 + ri(18), y - 3 + ri(5), 2, 1); } }, { sw: 28 }),
  baskets: prop(50, 30, g => { const b = (x, y, r, f) => { disc(g, '#9a7040', x, y + 5, r, 6); P(g, '#c79a5c', x - r, y, r * 2 + 1, 6); for (let i = -r; i <= r; i += 3) P(g, '#9a7040', x + i, y, 1, 7); f(x, y, r); P(g, '#e0b878', x - r, y, r * 2 + 1, 1); }; b(12, 17, 10, (x, y) => { for (let i = 0; i < 5; i++) { disc(g, '#5c9c50', x - 7 + i * 3.6, y - 3 - (i % 2) * 2, 3.6, 3); P(g, '#f4f6e4', x - 8 + i * 4, y - 2, 2, 3); } }); b(37, 18, 10, (x, y) => { for (let i = 0; i < 7; i++) { disc(g, '#d84a3c', x - 7 + (i % 4) * 4.6, y - 2 - (i / 4 | 0) * 3, 2.6); P(g, '#ffa488', x - 8 + (i % 4) * 4.6, y - 4 - (i / 4 | 0) * 3); } }); }),
  stool: prop(22, 18, g => { P(g, '#b98656', 2, 5, 18, 4); P(g, '#dcae78', 2, 5, 18, 1); P(g, '#8a5c3c', 4, 9, 3, 8); P(g, '#8a5c3c', 15, 9, 3, 8); }),
  chair: prop(26, 40, g => { P(g, '#c79a58', 4, 3, 3, 34); P(g, '#c79a58', 19, 3, 3, 20); for (let i = 0; i < 5; i++) P(g, i % 2 ? '#b98a4c' : '#e0bc7c', 6, 5 + i * 3, 14, 2); P(g, '#e0bc7c', 3, 22, 20, 4); P(g, '#a9783e', 3, 26, 20, 2); P(g, '#b98a4c', 19, 27, 3, 10); P(g, '#b98a4c', 11, 28, 2, 8); }),
  notice: prop(98, 70, g => { for (const x of [6, 88]) { P(g, '#7a5038', x, 10, 5, 58); P(g, '#a3714f', x, 10, 1, 58); } tiles(g, 0, 3, 98, 6, '#59626e'); P(g, '#7a5038', 9, 13, 80, 42); P(g, '#2f5a4c', 12, 16, 74, 36); P(g, '#3a6c5a', 12, 16, 74, 2); hanzi(g, '丰收节', 25, 18, 14, '#ffe48a', { gap: 3, weight: 'bold' }); for (let i = 0; i < 3; i++) { P(g, '#dcefe0', 17, 36 + i * 5, 30 + (i * 7) % 12, 1); P(g, '#ffc4c8', 56, 36 + i * 5, 24 - i * 5, 1); } disc(g, '#f5a0a8', 78, 24, 3); P(g, '#8ed09a', 78, 27, 1, 5); P(g, '#fff', 20, 53, 5, 1); }, { sw: 44 }),
  slogan: prop(152, 52, g => { P(g, '#f5efe0', 4, 10, 144, 41); P(g, 'rgba(60,50,90,.2)', 4, 10, 144, 4); tiles(g, 0, 3, 152, 6, '#59626e'); P(g, '#8d9090', 4, 45, 144, 6); for (let i = 0; i < 9; i++) P(g, '#c4947a', 8 + ri(130), 34 + ri(8), 6, 2); hanzi(g, '劳动最光荣', 25, 18, 18, '#cf2f35', { gap: 4, weight: 'bold' }); for (let i = 0; i < 12; i++) P(g, '#85a866', 5 + ri(138), 48 + ri(2), 5, 2); }, { sw: 74 }),
  pole: prop(44, 128, g => { P(g, '#8c7565', 19, 4, 6, 122); P(g, '#b39a86', 19, 4, 2, 122); P(g, '#665348', 23, 4, 2, 122); P(g, '#7a6456', 5, 14, 34, 4); for (const x of [7, 14, 28, 35]) { P(g, '#f4f4ee', x, 9, 4, 5); P(g, '#b9c4cc', x + 2, 9, 2, 5); } poly(g, '#9aa4ac', [[25, 30], [40, 22], [40, 44], [25, 37]]); poly(g, '#c8d0d4', [[25, 31], [38, 24], [38, 28], [25, 34]]); P(g, '#5c666e', 40, 21, 2, 24); P(g, '#e0483f', 16, 66, 12, 18); hanzi(g, '清', 16, 69, 12, '#fff3c4'); line(g, '#5c666e', 19, 34, 9, 30, 2); poly(g, '#3f5f58', [[5, 33], [12, 33], [16, 39], [1, 39]]); P(g, '#6d9388', 5, 33, 7, 1); disc(g, '#fff0b8', 8.5, 40, 2.6, 2); }, { sw: 7 }),
  tv: prop(50, 62, g => { P(g, '#7a5038', 6, 36, 38, 5); P(g, '#a3714f', 6, 36, 38, 1); P(g, '#5f3d30', 9, 41, 4, 20); P(g, '#5f3d30', 37, 41, 4, 20); P(g, '#5f3d30', 9, 51, 32, 3); line(g, '#b9bcc4', 24, 11, 14, 1); line(g, '#b9bcc4', 26, 11, 37, 2); P(g, '#b4402f', 7, 11, 36, 25); P(g, '#d4604a', 7, 11, 36, 2); P(g, '#2c2834', 10, 15, 24, 18); P(g, '#7cc4dc', 12, 17, 20, 14); P(g, '#f4d48a', 12, 26, 20, 5); P(g, '#e8506a', 18, 20, 4, 8); P(g, '#f6d3b0', 18, 18, 4, 3); P(g, '#fff6e0', 25, 22, 3, 6); P(g, '#f6d3b0', 25, 19, 3, 3); P(g, '#d4f0f4', 13, 18, 5, 1); disc(g, '#f0d8a0', 38, 18, 2); disc(g, '#f0d8a0', 38, 24, 2); P(g, '#7c2c26', 36, 28, 5, 5); }),
  busstop: prop(34, 66, g => { P(g, '#c9ccd0', 15, 20, 3, 45); P(g, '#eef0f0', 15, 20, 1, 45); P(g, '#f8f2e0', 2, 3, 30, 22); P(g, '#cf3a38', 2, 3, 30, 4); hanzi(g, '清河', 3, 9, 13, '#2c4f7c', { gap: 1, weight: 'bold' }); }, { sw: 7 }),
  boat: prop(122, 50, g => { poly(g, '#54423c', [[2, 24], [14, 34], [104, 34], [120, 22], [110, 44], [16, 44]]); poly(g, '#7c6250', [[2, 24], [14, 33], [104, 33], [120, 22], [118, 26], [106, 37], [14, 37]]); poly(g, '#a5866c', [[10, 30], [108, 30], [104, 34], [14, 34]]); for (let i = 0; i < 46; i++) { const h = 17 * Math.sqrt(1 - ((i - 22.5) / 23.5) ** 2), x = 36 + i; P(g, i % 8 < 1 ? '#2c2a34' : i % 2 ? '#454452' : '#3a3946', x, 33 - h, 1, h); P(g, '#686878', x, 33 - h); } disc(g, '#26242e', 38, 30, 4, 7); line(g, '#b08a5c', 98, 6, 112, 46, 2); P(g, '#e8cf9a', 88, 26, 8, 5); lantern(g, 33, 20, 4); P(g, 'rgba(190,236,236,.9)', 8, 45, 106, 1); P(g, 'rgba(190,236,236,.6)', 20, 47, 84, 1); }, { flat: 1 }),
  rail: prop(172, 24, g => { P(g, '#b5b4a8', 2, 8, 168, 4); P(g, '#dddacc', 2, 8, 168, 1); P(g, '#a3a298', 2, 18, 168, 5); P(g, '#c9c7ba', 2, 18, 168, 1); for (let x = 4; x < 168; x += 23) { P(g, '#c4c2b5', x, 3, 7, 20); P(g, '#e6e3d5', x, 3, 2, 20); P(g, '#97968e', x + 5, 3, 2, 20); disc(g, '#d6d3c5', x + 3, 2, 3, 2); if (x < 150) { P(g, '#aeada2', x + 10, 12, 10, 6); P(g, '#8f8e87', x + 12, 13, 6, 4); } } }, { flat: 1 }),
  reeds: prop(30, 40, g => { for (let i = 0; i < 11; i++) { const x = 5 + i * 2, h = 18 + ri(16), s = (i - 5) * .5; curve(g, pickOf(['#4f8f4c', '#67a854', '#84c062']), x, 38, x, 38 - h * .6, x + s * 2, 38 - h); if (i % 3 === 0) { P(g, '#c79a68', x + s * 2 - 1, 36 - h, 3, 6); P(g, '#e4c090', x + s * 2 - 1, 36 - h, 1, 6); } } }, { sw: 11 }),
  broom: prop(16, 42, g => { line(g, '#b98a56', 10, 2, 7, 26, 2); poly(g, '#d8b26c', [[4, 24], [10, 24], [13, 40], [1, 40]]); for (let i = 0; i < 4; i++) line(g, '#a9803e', 5 + i * 2, 28, 2 + i * 3, 39); P(g, '#c43c38', 4, 25, 7, 2); }, { sw: 5, sh: 2 }),
  pots: prop(44, 34, g => { for (const [x, c, f] of [[8, '#b5654a', '#ff8a9a'], [22, '#6f8aa0', '#fff2c8'], [35, '#b5654a', '#f25a5a']]) { poly(g, c, [[x - 6, 20], [x + 7, 20], [x + 5, 32], [x - 4, 32]]); P(g, lite(c, .25), x - 6, 20, 13, 2); disc(g, '#4f9650', x, 14, 6.5, 6); disc(g, '#74b862', x - 1, 12, 4, 3); for (let i = 0; i < 5; i++) P(g, f, x - 5 + ri(10), 9 + ri(9), 2, 2); } }),
  lampion: prop(34, 78, g => { P(g, '#a9825a', 6, 4, 3, 72); P(g, '#d0aa7c', 6, 4, 1, 72); for (let y = 14; y < 74; y += 12) P(g, '#7c5c3c', 6, y, 3, 1); line(g, '#a9825a', 7, 5, 22, 8, 2); lantern(g, 22, 17, 8); }, { sw: 6, sh: 2 }),
  lampion_small: () => { const cv = mk(22, 34), g = cv.getContext('2d'); lantern(g, 11, 8, 7.5); return outline(cv, .5); },
  flagpole: prop(40, 122, g => { P(g, '#9a9c9c', 10, 111, 20, 7); P(g, '#d2d1c6', 10, 111, 20, 2); P(g, '#b4b5ae', 13, 106, 14, 5); P(g, '#e4e2d8', 13, 106, 14, 1); P(g, '#c4c7cc', 18, 6, 3, 100); P(g, '#eef0f2', 18, 6, 1, 100); disc(g, '#e8be50', 19.5, 5, 2.5); P(g, '#d43038', 21, 9, 17, 13); P(g, '#ec4642', 21, 9, 17, 3); P(g, '#b5222a', 29, 10, 4, 12); P(g, '#ffd84a', 23, 11, 3, 3); P(g, '#ffd84a', 27, 10); P(g, '#ffd84a', 28, 13); }, { sw: 11 }),
  school_board: prop(92, 64, g => { for (const x of [7, 81]) { P(g, '#7a5038', x, 10, 4, 51); P(g, '#a3714f', x, 10, 1, 51); } tiles(g, 1, 3, 90, 7, '#a84438'); P(g, '#7a5038', 10, 12, 72, 39); P(g, '#294d42', 13, 15, 66, 33); P(g, '#356052', 13, 15, 66, 2); hanzi(g, '黑板报', 21, 17, 14, '#ffe48a', { gap: 2, weight: 'bold' }); P(g, '#dcefe0', 16, 35, 34, 1); P(g, '#f8c4c8', 16, 40, 24, 1); P(g, '#dcefe0', 55, 35, 18, 1); disc(g, '#ff9aa8', 70, 23, 2.4); P(g, '#8ed09a', 70, 26, 1, 4); P(g, '#f0e8d4', 20, 49, 6, 2); }, { sw: 40 }),
  bike_rack: prop(76, 44, g => { P(g, '#7a5238', 4, 34, 68, 4); P(g, '#a3714f', 4, 34, 68, 1); for (const x of [8, 66]) P(g, '#6a4430', x, 24, 3, 16); for (const [ox, c] of [[2, '#2c3038'], [20, '#2a4a62']]) { wheel(g, ox + 12, 30, 9); wheel(g, ox + 39, 30, 9); line(g, c, ox + 12, 30, ox + 21, 17, 2); line(g, c, ox + 21, 17, ox + 35, 17, 2); line(g, c, ox + 39, 30, ox + 34, 12, 2); line(g, '#d4d8de', ox + 34, 12, ox + 30, 10, 2); line(g, c, ox + 21, 17, ox + 25, 30, 2); line(g, c, ox + 35, 17, ox + 25, 30, 2); P(g, '#6a4232', ox + 17, 13, 7, 3); } }, { sw: 35 }),
  mailbox: prop(28, 56, g => { P(g, '#9a9c9c', 6, 46, 16, 7); P(g, '#cfcfc4', 6, 46, 16, 2); P(g, '#2e6b46', 8, 13, 12, 34); P(g, '#448a5c', 9, 13, 4, 34); P(g, '#215035', 17, 13, 3, 34); P(g, '#f0c446', 8, 22, 12, 3); P(g, '#1c3228', 10, 17, 8, 2); disc(g, '#448a5c', 14, 12, 6.5, 4); disc(g, '#5ea872', 12.5, 11, 3, 2); hanzi(g, '邮', 8, 28, 14, '#fff2b8', { weight: 'bold' }); }, { sw: 9 }),
  washtub: prop(44, 34, g => { P(g, '#8a5c3c', 7, 22, 30, 4); P(g, '#8a5c3c', 9, 26, 3, 6); P(g, '#8a5c3c', 32, 26, 3, 6); disc(g, '#7a5038', 22, 18, 14, 6); P(g, '#9c6c4a', 8, 11, 28, 8); for (let x = 11; x < 33; x += 4) P(g, '#7a5038', x, 12, 1, 7); disc(g, '#62b6c8', 22, 11, 12, 3.6); disc(g, '#dcf4f6', 19, 10.5, 5, 2); P(g, '#d8aa6e', 24, 5, 8, 8); P(g, '#a97a44', 25, 7, 6, 1); P(g, '#a97a44', 25, 10, 6, 1); P(g, '#5280b4', 6, 18, 10, 5); P(g, '#f8f2e4', 8, 15, 7, 3); }, { sw: 18 }),
  bamboo_pile: prop(56, 36, g => { for (const [y, c, l] of [[24, '#4e8c48', '#86c468'], [20, '#6aa04e', '#a8d876'], [16, '#849a4c', '#b8c870'], [28, '#5a944c', '#94cc6e']]) { P(g, c, 4, y, 42, 4); P(g, l, 4, y, 42, 1); for (let x = 12; x < 44; x += 12) P(g, '#356038', x, y, 1, 4); } for (const x of [14, 34]) { P(g, '#b88c52', x, 15, 2, 17); P(g, '#e0bc78', x, 15, 1, 17); } disc(g, '#b98f55', 43, 21, 9, 10); disc(g, '#dcb878', 43, 20, 7.5, 8.5); P(g, '#c2985e', 38, 19, 9, 2); }, { sw: 24 }),
  fence_h: prop(64, 24, g => { for (const x of [3, 21, 40, 58]) { P(g, '#8a623e', x, 4, 3, 18); P(g, '#b98e62', x, 4, 1, 18); } for (const y of [8, 15]) { P(g, '#a97e50', 1, y, 62, 3); P(g, '#d4aa74', 1, y, 62, 1); } }, { sw: 30, sh: 2 }),
  ladder: prop(34, 52, g => { line(g, '#9a6842', 11, 5, 4, 46, 3); line(g, '#9a6842', 23, 5, 28, 46, 3); line(g, '#c48f60', 11, 5, 4, 46, 1); for (let i = 0; i < 5; i++) { const y = 11 + i * 8; P(g, '#825434', 7 - i * .5, y, 18 + i, 2); } disc(g, '#b5844a', 24, 44, 7, 5); P(g, '#d8a86a', 17, 39, 14, 5); for (const [x, y] of [[20, 38], [24, 37], [28, 38], [22, 39], [26, 39]]) { disc(g, '#e8782c', x, y, 2.2); P(g, '#ffc278', x - .5, y - 1); } }, { sw: 14 }),
  stone_lantern: prop(30, 56, g => { P(g, '#8a8e92', 7, 46, 16, 7); P(g, '#b4b6ae', 7, 46, 16, 2); P(g, '#9a9c9c', 12, 29, 6, 18); P(g, '#c4c5bc', 12, 29, 2, 18); P(g, '#8a8e92', 7, 26, 16, 4); P(g, '#9a9c9c', 9, 15, 12, 11); P(g, '#ffca64', 12, 17, 6, 7); P(g, '#fff2b0', 13, 18, 4, 5); P(g, '#6a7078', 15, 17, 1, 7); poly(g, '#6c727a', [[2, 15], [15, 6], [28, 15], [25, 17], [5, 17]]); poly(g, '#9aa0a6', [[5, 14], [15, 7], [25, 14]]); disc(g, '#b4b6ae', 15, 5, 2.4, 2); P(g, '#82a866', 8, 49, 4, 2); }, { sw: 11 }),
  stone_stele: prop(36, 56, g => { P(g, '#8a8e92', 4, 45, 28, 8); P(g, '#b4b6ae', 4, 45, 28, 2); P(g, '#a4a69e', 8, 9, 20, 36); P(g, '#c8c9be', 8, 9, 3, 36); P(g, '#7c8084', 25, 9, 3, 36); disc(g, '#b4b6ae', 18, 9, 10, 5); P(g, '#7a9e60', 7, 42, 6, 3); P(g, '#7a9e60', 22, 12, 4, 2); hanzi(g, '清音', 11, 13, 14, '#9a282c', { vertical: true, gap: 1, weight: 'bold' }); }, { sw: 14 }),
  boulder: prop(44, 30, g => { disc(g, '#72767c', 25, 20, 15, 8); disc(g, '#92969a', 24, 17, 13, 7); disc(g, '#b4b6ae', 21, 14, 9, 4); disc(g, '#686c74', 11, 22, 8, 5); disc(g, '#8a8e92', 10, 20, 6, 4); for (const [x, y] of [[15, 13], [27, 15], [9, 19]]) { P(g, '#6a9656', x, y, 5, 2); P(g, '#8eb872', x + 1, y - 1, 3, 1); } posy(g, 36, 23, '#ffd9e4'); posy(g, 5, 24, '#fff0a0'); }, { sw: 20 }),
  radio_mast: prop(28, 96, g => { P(g, '#8a623e', 13, 6, 3, 88); P(g, '#b98e62', 13, 6, 1, 88); P(g, '#7a5238', 11, 66, 7, 28); P(g, '#6a4830', 5, 16, 19, 2); for (const x of [6, 21]) P(g, '#f2f2ea', x, 13, 3, 3); line(g, '#4a4e58', 7, 14, 22, 14, 1); line(g, '#4a4e58', 14, 15, 10, 88, 1); P(g, '#f2f2ea', 13, 32, 3, 2); }, { sw: 7, sh: 2 }),
  well_bucket: prop(38, 28, g => { P(g, '#a97a4c', 2, 16, 34, 3); P(g, '#d8aa74', 2, 16, 34, 1); poly(g, '#8a5838', [[12, 12], [24, 12], [22, 24], [14, 24]]); P(g, '#b98656', 13, 13, 9, 3); P(g, '#5a6068', 12, 15, 12, 1); P(g, '#5a6068', 13, 20, 10, 1); disc(g, '#4aa8c2', 18, 12, 4.5, 1.5); P(g, '#c9a66c', 26, 20, 8, 4); P(g, '#a3804c', 27, 21, 6, 2); }, { sw: 16 }),
  flower_bed: prop(54, 24, g => { P(g, '#8c5442', 3, 14, 48, 8); P(g, '#b47258', 3, 14, 48, 2); for (let x = 11; x < 48; x += 8) P(g, '#6c3e32', x, 15, 1, 7); P(g, '#5e4236', 5, 11, 44, 4); for (let i = 0; i < 7; i++) { const fx = 7 + i * 6.5; disc(g, '#4a8e4c', fx, 11, 4, 3); disc(g, '#6eb462', fx - 1, 9, 2.5, 2); P(g, pickOf(['#e84a58', '#f5b83c', '#ff9ab0', '#fff4c8']), fx - 1, 7 + (i % 2), 3, 2); } }, { sw: 25 }),
};
const propCache = {};
function getProp(k) { if (!propCache[k]) { seed(k.length * 331 + k.charCodeAt(0) * 17 + 3); for (let i = 0; i < 4; i++) R(); propCache[k] = PROPS[k](); } return propCache[k]; }
function stall(goods) {
  const cv = mk(80, 74), g = cv.getContext('2d'); for (const x of [8, 69]) { P(g, '#a9825a', x, 18, 3, 54); P(g, '#d0aa7c', x, 18, 1, 54); }
  P(g, '#9a6a48', 6, 50, 68, 20); P(g, '#c08c60', 6, 47, 68, 4); P(g, '#dcae80', 6, 47, 68, 1); for (let x = 16; x < 74; x += 11) P(g, '#7c5238', x, 52, 1, 18); P(g, '#f4ecd8', 10, 53, 22, 12); hanzi(g, '鲜', 14, 53, 12, '#c2303a', { weight: 'bold' });
  g.save(); g.translate(8, 18); goods(g); g.restore();
  for (let x = 2, i = 0; x < 78; x += 8, i++) { const c = i % 2 ? '#fbf3e0' : '#5f8fb4', sag = Math.round(Math.sin(i / 9 * 3.14) * 3); P(g, c, x, 6 + sag, 8, 15); P(g, lite(c, .3), x, 6 + sag, 8, 2); P(g, dark(c, .16), x, 17 + sag, 8, 4); disc(g, dark(c, .16), x + 3.5, 21 + sag, 3.5, 2.6); }
  outline(cv, .6, [48, 32, 50]); const out = mk(80, 74), o = out.getContext('2d'); groundShadow(o, 40, 70, 36, 4, .24); o.drawImage(cv, 0, 0); return out;
}
// the face of a stone arch bridge, painted on the water just south of the deck
function bridgeArch(g, x, y, w) {
  const X = x * T - 6, Y = y * T, W = w * T + 12, c = X + W / 2; P(g, '#8b9192', X, Y, W, 26); for (let r = 0; r < 4; r++) for (let q = X + (r % 2) * 9; q < X + W; q += 18) { P(g, '#727a80', q, Y + r * 7, 1, 7); } for (let r = 0; r < 4; r++) P(g, '#727a80', X, Y + r * 7, W, 1);
  for (let i = 0; i < 5; i++) { P(g, '#6f9a5c', X + 4 + i * 29, Y + 2 + (i % 2) * 8, 7, 2); P(g, '#8fb874', X + 5 + i * 29, Y + 4 + (i % 2) * 8, 3, 4); }
  g.save(); g.beginPath(); g.rect(X, Y, W, 26); g.clip(); disc(g, '#d6d3c5', c, Y + 30, W * .36 + 4, 25); disc(g, '#8b9192', c, Y + 30, W * .36 + 1, 22); disc(g, '#26465e', c, Y + 30, W * .36, 21); g.restore();
  for (let y = 0; y < 15; y++) { const h = Math.round(W * .36 * Math.sqrt(1 - (y / 15) ** 2)); P(g, 'rgba(30,62,96,.42)', c - h + (y % 4 === 3 ? 3 : 0), Y + 26 + y, h * 2, 1); }   // its reflection
  P(g, '#c9eeea', X + 8, Y + 26, W * .1, 1); P(g, '#c9eeea', X + W * .9 - 8, Y + 26, W * .1, 1);
}
// stone washing steps going down into the river
function riverSteps(g, x, y) { for (let i = 0; i < 5; i++) { const q = x + i * 8; P(g, '#d2d1c6', q, y, 8, 34); P(g, '#eceadc', q, y, 1, 34); P(g, '#84898c', q + 7, y, 1, 34); if (i > 2) P(g, 'rgba(74,168,194,.4)', q, y, 8, 34); } P(g, '#727a80', x, y + 34, 40, 4); P(g, '#84898c', x, y - 1, 40, 1); }

// redrawn outdoor furniture: same footprints as FURN in index.html, so nothing about collisions changes
const FURNITURE = {
  bench: [2, 1, g => { P(g, 'rgba(38,34,72,.22)', 2, 29, 60, 3); for (const x of [7, 52]) { P(g, '#8d9090', x, 18, 6, 12); P(g, '#b4b5ae', x, 18, 2, 12); } P(g, '#70452f', 2, 5, 60, 4); P(g, '#a87350', 2, 5, 60, 1); P(g, '#70452f', 2, 10, 60, 3); P(g, '#96623f', 1, 15, 62, 5); P(g, '#c48e62', 1, 15, 62, 1); P(g, '#5a3628', 1, 20, 62, 1); }],
  signpost: [1, 1, g => { P(g, 'rgba(38,34,72,.22)', 14, 53, 20, 3); P(g, '#70452f', 22, 6, 5, 48); P(g, '#a87350', 22, 6, 1, 48); for (const [y, t, s] of [[6, '松岭', 0], [21, '荷塘', 1], [36, '茶山', 0]]) { const x = s ? 12 : 4; poly(g, '#70452f', s ? [[x - 1, y - 1], [x + 29, y - 1], [x + 36, y + 6], [x + 29, y + 14], [x - 1, y + 14]] : [[x + 36, y - 1], [x + 6, y - 1], [x - 1, y + 6], [x + 6, y + 14], [x + 36, y + 14]]); P(g, '#f2e0b4', x + (s ? 0 : 7), y, 28, 13); hanzi(g, t, x + (s ? 2 : 9), y, 12, '#7c2a2c', { gap: 0, weight: 'bold' }); } }, 56, 48],
  laundry: [2, 1, g => { P(g, 'rgba(38,34,72,.2)', 4, 59, 56, 3); for (const x of [3, 58]) { P(g, '#a9825a', x, 6, 3, 54); P(g, '#d0aa7c', x, 6, 1, 54); } P(g, '#c79a58', 0, 9, 64, 2); const hang = (x, w, h, c) => { P(g, c, x, 11, w, h); P(g, dark(c, .16), x + w - 2, 11, 2, h); P(g, dark(c, .1), x + w * .4, 14, 1, h - 5); P(g, '#e0b060', x + 2, 8, 2, 4); P(g, '#e0b060', x + w - 4, 8, 2, 4); }; hang(8, 14, 25, '#fbf8ee'); P(g, '#fbf8ee', 5, 13, 20, 6); hang(28, 12, 30, '#4f78b0'); P(g, 'rgba(0,0,0,.0)', 33, 24, 1, 14); hang(44, 12, 20, '#f0788a'); for (let i = 0; i < 4; i++) P(g, '#fff2d8', 46 + (i % 2) * 5, 14 + i * 4, 2, 2); }, 62],
  well: [1.5, 1.5, g => { P(g, 'rgba(38,34,72,.24)', 4, 52, 42, 5); for (const x of [6, 38]) { P(g, '#70452f', x, 10, 4, 36); P(g, '#a87350', x, 10, 1, 36); } tiles(g, 0, 3, 48, 8, '#59626e'); P(g, '#70452f', 8, 18, 32, 3); P(g, '#d8c090', 23, 20, 2, 12); poly(g, '#96623f', [[18, 30], [30, 30], [28, 39], [20, 39]]); P(g, '#c48e62', 18, 30, 12, 1); disc(g, '#8d9090', 24, 46, 19, 9); disc(g, '#b4b5ae', 24, 43, 19, 8); disc(g, '#4c5560', 24, 43, 14, 5); disc(g, '#4aa8c2', 24, 44, 12, 3.4); for (const x of [8, 18, 30, 40]) P(g, '#72787c', x, 47, 1, 6); P(g, '#85a866', 8, 51, 9, 2); }, 58],
  crate: [1, 1, g => { P(g, 'rgba(38,34,72,.22)', 1, 28, 30, 4); P(g, '#b98656', 1, 8, 30, 22); P(g, '#dcae78', 1, 8, 30, 2); for (const y of [14, 21]) P(g, '#8a5c3c', 1, y, 30, 2); P(g, '#8a5c3c', 3, 8, 2, 22); P(g, '#8a5c3c', 27, 8, 2, 22); for (let i = 0; i < 6; i++) { disc(g, '#f08a34', 6 + i * 4, 6 - (i % 2) * 2, 3); P(g, '#ffc884', 5 + i * 4, 4 - (i % 2) * 2); } }],
};

// ---------- small pick-up flowers and leaves ----------
function icon(k) {
  const cv = mk(20, 22), g = cv.getContext('2d'), s = '#4c9a4e', sl = '#7cc466'; const stem = () => { curve(g, s, 10, 20, 9, 14, 10, 9, 2); disc(g, s, 6, 15, 3, 1.6); disc(g, sl, 14, 13, 3, 1.6); };
  const bloom = (x, y, c, e, r = 2.4) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; disc(g, i < 2 || i > 3 ? c : dark(c, .12), x + Math.cos(a) * r, y + Math.sin(a) * r, 1.9, 1.9); } disc(g, e, x, y, 1.2); };
  if (k === 'incense') { disc(g, '#8a6a4c', 10, 18, 7, 3); disc(g, '#b5906a', 10, 17, 6, 2); for (const x of [7, 10, 13]) { P(g, '#b5523c', x, 6, 1, 11); P(g, '#ffb04c', x, 5, 1, 2); } P(g, '#e8e6ee', 9, 1, 2, 2); P(g, '#d4d2e0', 11, 0, 1, 2); }
  else if (k === 'lotus') { disc(g, '#3f9560', 10, 16, 9, 4.4); disc(g, '#6cc07e', 9, 15, 6, 2.6); for (const [x, r] of [[6, 2.6], [14, 2.6], [10, 3.2]]) disc(g, x === 10 ? '#ffc4d4' : '#f08cae', x, 9, r, 4.4); P(g, '#fff0a0', 9, 11, 3, 2); }
  else if (k === 'mint') { stem(); for (const [x, y] of [[6, 10], [14, 8], [10, 5]]) { disc(g, '#3fae78', x, y, 4, 2.8); disc(g, '#86e2a8', x - 1, y - .8, 2.2, 1.2); } }
  else if (k === 'tea') { stem(); for (const [x, y] of [[6, 8], [14, 7]]) { disc(g, '#55a04c', x, y, 4, 2); P(g, '#a8de78', x - 2, y - 1, 4, 1); } disc(g, '#c8ee94', 10, 4, 1.8, 3.6); }
  else if (k === 'pine') { for (let i = 0; i < 4; i++) poly(g, ['#2f6754', '#3f7f5c', '#579a66', '#80b874'][i], [[10, 1 + i * 2], [17 - i, 12 + i], [3 + i, 12 + i]]); P(g, '#7a5238', 9, 14, 3, 6); P(g, '#bfe8f2', 6, 9, 1, 2); P(g, '#bfe8f2', 13, 11, 1, 2); }
  else if (k === 'cedar') { disc(g, '#8a5c3c', 10, 14, 7, 5); disc(g, '#b98656', 10, 12, 6, 3.4); disc(g, '#f0a63b', 10, 13, 3, 3.6); P(g, '#ffe49a', 9, 11, 1, 3); }
  else if (k === 'lavender') { for (const [x, t] of [[6, 5], [10, 1], [14, 4]]) { curve(g, s, 10, 20, x, 15, x, 10); for (let i = 0; i < 4; i++) { disc(g, i % 2 ? '#a07fe0' : '#8561cc', x, t + 1 + i * 2.6, 2, 1.4); P(g, '#dac8ff', x - 1, t + i * 2.6); } } }
  else if (k === 'osmanthus') { stem(); for (const [x, y] of [[7, 8], [12, 9], [10, 4], [14, 5], [5, 5]]) { disc(g, '#f2a83a', x, y, 2, 2); P(g, '#ffe07a', x - 1, y - 1, 2, 1); } }
  else if (k === 'rose') { stem(); disc(g, '#c22c44', 10, 7, 5, 4.6); disc(g, '#ec4c60', 9.5, 6, 3.8, 3.2); curve(g, '#9c1e36', 7, 6, 10, 3, 13, 7); P(g, '#ff9aa2', 8, 4, 2, 1); }
  else { stem(); bloom(10, 6, k === 'orange' ? '#fff0dc' : '#ffffff', k === 'orange' ? '#f29a3c' : '#ffd95a', 2.8); }
  return outline(cv, .55, [44, 40, 60]);
}
Object.assign(A, { ground, houseShadow, tree, house, getProp, stall, bridgeArch, riverSteps, FURNITURE, icon, lantern, SIGNS, TREE_KINDS: Object.keys(TREE) });
})(window.QART);
