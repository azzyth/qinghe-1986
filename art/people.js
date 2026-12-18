// Characters (32 x 48, four walk frames, three views) and 96 x 96 dialog portraits.
(function (A) {
'use strict';
const { mk, rgb, mix, dark, lite, bright, P, disc, poly, line, curve, outline, groundShadow } = A;
const BLUSH = '#f08f86', INK = '#33202c', RED = '#dc3a3c';
const skinLegs = o => o.legs === o.skin;

// ================================================================ world sprites
// bottom edge of the fringe, per column, for a head of half-width 10 centred on 15.5
function fringe(o, x) {
  const d = x - 15.5, a = Math.abs(d);
  if (o.elder && !o.bun) return a > 7.5 ? 19 : 10;
  if (o.elder || (o.bun && !o.young)) return a > 8 ? 20 : 11 + a * .55;
  if (o.messy) return a > 8 ? 20 : 15 + [0, 1, 3, 1, 0, 2, 3, 1, 0, 1, 3, 2, 0, 1, 2, 3, 1, 0, 2, 1][Math.round(x) - 6] * .9;
  if (o.swept) return a > 8 ? 19 : 12 + (d + 8) * .28;
  if (o.part === 'left') return a > 8 ? 23 : d < -3 ? 17 - (d + 8) * .9 : 12.5 + (d + 3) * .5;
  if (o.braids || o.young) return a > 8 ? 21 : 16 + (Math.round(x) % 3 === 0 ? 0 : 1);
  return a > 8 ? 19 : 14 + (Math.round(x) % 4 === 1 ? 2 : Math.round(x) % 4 === 2 ? 1 : 0);
}
function hairCap(g, o, hy, side) {
  const h = o.hair, hs = dark(h, .34), hl = mix(lite(h, .2), '#b88a6a', .22);
  for (let x = 6; x <= 25; x++) {
    const top = Math.round(17 - 9.6 * Math.sqrt(Math.max(0, 1 - ((x - 15.5) / 10.4) ** 2)));
    const bot = Math.round(side ? (x <= 13 ? 24 - Math.max(0, 8 - x) * 1.2 : x <= 15 ? 18 : fringe(o, Math.min(23, x)) - 1) : fringe(o, x));
    P(g, h, x, top + hy, 1, Math.max(1, bot - top));
    if (bot - top <= 4 || (o.elder && !o.bun && Math.abs(x - 15.5) < 7.5)) continue;
    if ((x * 7) % 5 < 2) P(g, hs, x, bot + hy - 2, 1, 2);
    if (x > 8 && x < 22 && x % 5 !== 3) P(g, hl, x, top + hy + 3 + (x % 2));
  }
  P(g, hs, 24, 14 + hy, 2, 4);
}
function eyesFront(g, o, hy, blink) {
  for (const x of [11, 19]) {
    if (blink) { P(g, INK, x - 1, 22 + hy, 3, 1); continue; }
    if (o.elder) { P(g, INK, x, 21 + hy, 2, 2); P(g, dark(o.skin, .18), x - 1, 24 + hy, 3, 1); continue; }
    P(g, INK, x, 19 + hy, 2, 4); P(g, '#fff', x, 19 + hy); P(g, '#7a4c44', x + 1, 22 + hy);
  }
  if (o.glasses) {
    const c = '#4a4250';
    for (const x of [9, 18]) { P(g, c, x, 18 + hy, 5, 1); P(g, c, x, 23 + hy, 5, 1); P(g, c, x - 1, 19 + hy, 1, 4); P(g, c, x + 5, 19 + hy, 1, 4); }
    P(g, c, 15, 20 + hy, 2, 1);
  }
  P(g, BLUSH, 8, 23 + hy, 2, 1); P(g, BLUSH, 22, 23 + hy, 2, 1); P(g, dark(o.skin, .3), 15, 24 + hy, 2, 1);
  if (o.stubble) P(g, mix(o.skin, '#6a5a5a', .35), 13, 26 + hy, 6, 1);
}
function torso(g, o, by, view) {
  const c = o.top, cl = lite(c, .35), white = bright(c) > 660, sh = white ? '#d5d5e0' : dark(c, .2);
  if (view === 'side') { P(g, c, 12, 28 + by, 8, 11); P(g, sh, 12, 29 + by, 2, 10); P(g, c, 13, 27 + by, 6, 1); }
  else {
    P(g, c, 10, 28 + by, 12, 11); P(g, c, 11, 27 + by, 10, 1); P(g, sh, 20, 29 + by, 2, 10); P(g, sh, 10, 37 + by, 12, 2);
    if (view === 'front') {
      P(g, dark(o.skin, .22), 14, 27 + by, 4, 1); P(g, o.skin, 15, 28 + by, 2, 1);
      P(g, cl, 12, 27 + by, 2, 2); P(g, cl, 18, 27 + by, 2, 2); P(g, white ? '#b8b8ca' : dark(c, .42), 15, 30 + by, 1, 8);
      if (!o.skirt && !white) { P(g, dark(c, .35), 12, 31 + by, 2, 1); P(g, dark(c, .35), 18, 31 + by, 2, 1); }   // chest pockets
    } else P(g, sh, 15, 30 + by, 1, 8);
  }
  if (o.scarf) {
    P(g, RED, 12, 27 + by, 8, 2);
    if (view === 'back') poly(g, '#b42a34', [[11, 28 + by], [21, 28 + by], [16, 34 + by]]); else { P(g, RED, 14, 29 + by, 2, 3); P(g, '#b42a34', 16, 29 + by, 2, 4); }
  }
}
function legs(g, o, f, view) {
  const l = o.legs, ls = dark(l, .22), shoe = '#4a3440', sock = skinLegs(o) ? '#fbf7ee' : null;
  const leg = (x, y0, y1, c) => { P(g, c, x, y0, 3, y1 - y0); if (sock) P(g, sock, x, y1 - 2, 3, 2); P(g, shoe, x, y1, 4, 2); };
  if (view === 'side') {
    if (f === 1) { leg(10, 38, 43, ls); leg(17, 38, 44, l); } else if (f === 3) { leg(17, 38, 44, ls); leg(10, 38, 43, l); } else { leg(15, 38, 44, ls); leg(13, 38, 44, l); }
    return;
  }
  const a = f === 3 ? -2 : 0, b = f === 1 ? -2 : 0;
  leg(12, 38, 44 + a, a ? ls : l); leg(17, 38, 44 + b, b ? ls : l); P(g, shoe, 11, 44 + a, 1, 2);
}
function skirt(g, o, by, view) {
  if (!o.skirt) return;
  const s = o.skirt, x0 = view === 'side' ? 11 : 9, w = view === 'side' ? 10 : 14;
  P(g, s, x0 + 1, 36 + by, w - 2, 2); P(g, s, x0, 38 + by, w, 3); P(g, lite(s, .2), x0 + 1, 36 + by, w - 2, 1);
  for (let i = 1; i < w; i += 3) P(g, dark(s, .24), x0 + i, 37 + by, 1, 4);
}
function braid(g, o, x, y) {
  const hs = dark(o.hair, .34);
  for (let i = 0; i < 4; i++) disc(g, i % 2 ? hs : o.hair, x, y + i * 2.6, 2, 1.6);
  P(g, RED, x - 2, y + 8, 4, 2); P(g, o.hair, x - 1, y + 10, 2, 2);
}
function cap(g, o, hy, view) {
  disc(g, o.cap, 15.5, 11 + hy, 10.4, 4.6); P(g, dark(o.cap, .3), 6, 13 + hy, 20, 2);
  if (view === 'front') { P(g, dark(o.cap, .45), 8, 15 + hy, 16, 1); P(g, '#f5c84a', 15, 10 + hy, 2, 2); }
  if (view === 'side') { P(g, dark(o.cap, .45), 20, 15 + hy, 9, 1); P(g, '#f5c84a', 22, 11 + hy, 2, 2); }
}
function person(o, f = 0, view = 'down', blink = false) {
  const cv = mk(32, 48), g = cv.getContext('2d'), step = f === 1 || f === 3, by = step ? -1 : 0, hy = by;
  const hs = dark(o.hair, .34), c = o.top, cs = bright(c) > 660 ? '#d5d5e0' : dark(c, .2), sk = o.skin, skS = dark(sk, .16), sw = f === 1 ? 1 : f === 3 ? -1 : 0;
  if (o.elder && !o.bun) disc(g, sk, 15.5, 17 + hy, 9.4, 9);   // bald crown
  const longHair = () => { P(g, o.hair, 6, 17 + hy, 20, 13); P(g, hs, 7, 30 + hy, 18, 2); P(g, o.hair, 8, 30 + hy, 4, 3); P(g, o.hair, 20, 30 + hy, 4, 3); };
  if (view === 'side') {
    if (o.long) { P(g, o.hair, 7, 16 + hy, 8, 15); P(g, hs, 7, 29 + hy, 6, 3); }
    legs(g, o, f, 'side'); torso(g, o, by, 'side'); skirt(g, o, by, 'side');
    const ax = f === 1 ? 12 : f === 3 ? 17 : 14;
    P(g, cs, ax, 29 + by, 4, 7); P(g, c, ax, 29 + by, 3, 6); P(g, sk, ax + (f === 3 ? 1 : 0), 36 + by, 3, 2);
    disc(g, sk, 16.5, 19.5 + hy, 8.6, 7.8); P(g, sk, 25, 20 + hy, 1, 2); P(g, skS, 12, 26 + hy, 9, 1);
    hairCap(g, o, hy, true); P(g, sk, 13, 20 + hy, 2, 3); P(g, skS, 13, 21 + hy);
    if (blink) P(g, INK, 20, 22 + hy, 3, 1); else if (o.elder) P(g, INK, 21, 21 + hy, 2, 2); else { P(g, INK, 21, 19 + hy, 2, 4); P(g, '#fff', 21, 19 + hy); }
    if (o.glasses) { P(g, '#4a4250', 19, 18 + hy, 5, 1); P(g, '#4a4250', 19, 23 + hy, 5, 1); P(g, '#4a4250', 15, 20 + hy, 4, 1); }
    P(g, BLUSH, 19, 24 + hy, 2, 1); P(g, dark(sk, .3), 23, 24 + hy, 2, 1);
    if (o.braids) braid(g, o, 10, 24 + hy);
    if (o.bun) { disc(g, o.hair, 7, 12 + hy, 3.6); P(g, hs, 6, 14 + hy, 3, 1); }
    if (o.clip) { P(g, '#e8465a', 17, 13 + hy, 4, 2); P(g, '#ffc0c4', 18, 13 + hy); }
    if (o.cap) cap(g, o, hy, 'side');
  } else if (view === 'up') {
    legs(g, o, f, 'back'); torso(g, o, by, 'back'); skirt(g, o, by, 'back');
    P(g, c, 7, 29 + by, 3, 7 + sw); P(g, cs, 22, 29 + by, 3, 7 - sw); P(g, sk, 7, 36 + by + sw, 3, 2); P(g, sk, 22, 36 + by - sw, 3, 2);
    P(g, skS, 14, 26 + hy, 4, 2); disc(g, o.hair, 15.5, 17.2 + hy, 10.4, 9.8); P(g, sk, 5, 20 + hy, 1, 2); P(g, sk, 26, 20 + hy, 1, 2);
    const hl = mix(lite(o.hair, .2), '#b88a6a', .22);
    for (let x = 9; x < 22; x++) if (x % 5 !== 3) P(g, hl, x, 11 + hy + (x % 2) + (Math.abs(x - 15.5) > 5 ? 1 : 0));
    for (let x = 8; x < 24; x += 3) P(g, hs, x, 22 + hy, 1, 3);
    if (o.long) { longHair(); for (let x = 9; x < 24; x += 4) P(g, hs, x, 22 + hy, 1, 8); }
    if (o.braids) { braid(g, o, 9, 25 + hy); braid(g, o, 22, 25 + hy); }
    if (o.bun) { disc(g, o.hair, 15.5, 10 + hy, 4.6, 4); P(g, hs, 12, 13 + hy, 8, 1); }
    if (o.clip) P(g, '#e8465a', 9, 13 + hy, 3, 2);
    if (o.cap) cap(g, o, hy, 'back');
  } else {
    if (o.long) longHair();
    if (o.bun) { disc(g, o.hair, 15.5, 6 + hy, 4.4, 3.6); P(g, hs, 12, 8 + hy, 8, 1); }
    legs(g, o, f, 'front'); torso(g, o, by, 'front'); skirt(g, o, by, 'front');
    P(g, c, 7, 29 + by, 3, 7 - sw); P(g, cs, 22, 29 + by, 3, 7 + sw); P(g, sk, 7, 36 + by - sw, 3, 2); P(g, sk, 22, 36 + by + sw, 3, 2);
    disc(g, sk, 15.5, 19.5 + hy, 9.2, 7.8); P(g, skS, 11, 26 + hy, 10, 1); P(g, sk, 5, 20 + hy, 1, 2); P(g, sk, 26, 20 + hy, 1, 2);
    for (let x = 8; x < 24; x++) P(g, skS, x, Math.round(fringe(o, x)) + hy);
    hairCap(g, o, hy, false); eyesFront(g, o, hy, blink);
    if (o.long) { P(g, o.hair, 6, 18 + hy, 2, 13); P(g, o.hair, 24, 18 + hy, 2, 13); P(g, hs, 7, 24 + hy, 1, 7); }
    if (o.braids) { braid(g, o, 7, 25 + hy); braid(g, o, 24, 25 + hy); }
    if (o.clip) { P(g, '#e8465a', 20, 13 + hy, 4, 2); P(g, '#ffc0c4', 21, 13 + hy); }
    if (o.cap) cap(g, o, hy, 'front');
  }
  outline(cv);
  const out = mk(32, 48), og = out.getContext('2d'); groundShadow(og, 15.5, 45, 9, 2.4, .26);
  if (o.small) { og.drawImage(cv, 0, 41, 32, 7, 0, 41, 32, 7); og.drawImage(cv, 0, 34, 32, 5, 0, 36, 32, 5); og.drawImage(cv, 0, 27, 32, 4, 0, 32, 32, 4); og.drawImage(cv, 0, 0, 32, 27, 0, 5, 32, 27); }
  else og.drawImage(cv, 0, 0);
  return out;
}
function cat() {
  const cv = mk(30, 24), g = cv.getContext('2d'), c = '#8d8794', d = '#6b6474', w = '#f8f0e2';
  curve(g, c, 23, 18, 29, 16, 26, 7, 3); disc(g, c, 17, 17, 8, 5); P(g, d, 14, 12, 2, 5); P(g, d, 18, 12, 2, 5);
  for (const x of [11, 20]) { P(g, c, x, 20, 3, 3); P(g, w, x, 22, 3, 1); }
  disc(g, c, 8, 11, 6.4, 5.4); poly(g, c, [[2, 9], [3, 2], [7, 6]]); poly(g, c, [[9, 6], [13, 2], [14, 9]]); P(g, '#f0a0a0', 4, 5, 1, 2); P(g, '#f0a0a0', 12, 5, 1, 2);
  disc(g, w, 8, 14, 3.4, 2.4); for (const x of [5, 10]) { P(g, '#f8d860', x, 10, 2, 3); P(g, '#2a2030', x === 5 ? 6 : 10, 10, 1, 3); }
  P(g, '#e87a8a', 8, 13); P(g, d, 7, 6, 1, 2); P(g, d, 9, 6, 1, 2);
  return outline(cv);
}

// ================================================================ portraits
const MOOD = { neutral: ['#dcebe0', '#c2dcd2'], smile: ['#fff0bc', '#ffdf8e'], shy: ['#ffdcd8', '#fbc0c0'], sad: ['#cfdcf2', '#a9bfe2'], surprised: ['#ffe2c0', '#ffc896'] };
const cache = {};
function moodBg(g, expr) {
  const [a, b] = MOOD[expr] || MOOD.neutral; P(g, a, 0, 0, 96, 96);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const t = (y + Math.abs(x - 48) * .35) / 110, n = ((x & 1) * 2 + (y & 1) * 3) % 4 / 4; if (t > .42 + n * .3) P(g, b, x, y); }
  if (expr === 'sad') for (let i = 0; i < 12; i++) P(g, '#e6eefb', (i * 37) % 96, (i * 23) % 80, 1, 7);
  if (expr === 'surprised') for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283; line(g, '#fff3dc', 48 + Math.cos(an) * 44, 44 + Math.sin(an) * 44, 48 + Math.cos(an) * 60, 44 + Math.sin(an) * 60, 2); }
  if (expr === 'smile') for (const [x, y] of [[10, 14], [84, 20], [15, 46], [86, 54]]) { P(g, '#fffbe6', x - 2, y, 5, 1); P(g, '#fffbe6', x, y - 2, 1, 5); }
  if (expr === 'shy') for (const [x, y] of [[9, 20], [83, 14], [87, 44]]) { disc(g, '#ffeeec', x - 1.5, y, 2); disc(g, '#ffeeec', x + 1.5, y, 2); poly(g, '#ffeeec', [[x - 3.5, y + 1], [x + 4, y + 1], [x + .2, y + 5]]); }
}
function bigFringe(l, x) {
  const d = x - 47.5, a = Math.abs(d), saw = (p, q) => Math.abs(((x + q) % p) - p / 2) / (p / 2);
  if (l.elder && !l.bun) return a > 20 ? 48 : 20;
  if (l.elder || (l.bun && !l.young)) return a > 22 ? 50 : 21 + a * a * .045;
  if (l.messy) return a > 23 ? 52 : 29 + saw(10, 3) * 11 - saw(23, 0) * 4;
  if (l.swept) return a > 23 ? 48 : 22 + (d + 24) * .30 + saw(13, 2) * 4;
  if (l.part === 'left') return a > 22 ? 66 : d < -7 ? 42 - Math.pow((d + 24) / 17, 1.6) * 20 : 22 + (d + 7) * .62 + saw(11, 4) * 3;
  if (l.braids || l.young) return a > 23 ? 54 : 36 + saw(8, 1) * 4;
  return a > 23 ? 48 : 28 + saw(12, 5) * 7;
}
function clothes(g, l, girl, top, sk, skS) {
  const white = bright(top) > 660, tS = white ? '#d3d5e4' : dark(top, .22), tL = lite(top, .3), edge = '#b9bdd2';
  poly(g, top, [[10, 96], [14, 84], [26, 76], [40, 72], [56, 72], [70, 76], [82, 84], [86, 96]]); poly(g, tS, [[68, 77], [82, 84], [86, 96], [72, 96]]); line(g, tS, 22, 86, 24, 96, 2);
  P(g, skS, 39, 62, 18, 13); P(g, sk, 39, 68, 15, 7); poly(g, sk, [[39, 73], [57, 73], [48, 81]]); poly(g, skS, [[39, 66], [57, 66], [57, 70], [48, 73]]);
  const collar = (c, e, pts) => { for (const s of [1, -1]) { const q = pts.map(([x, y]) => [s > 0 ? x : 96 - x, y]); poly(g, c, q); line(g, e, ...q[2], ...q[3]); line(g, e, ...q[1], ...q[2]); } };
  if (l.scarf) { poly(g, '#e04040', [[32, 72], [64, 72], [58, 82], [38, 82]]); poly(g, '#b82c38', [[44, 80], [52, 80], [58, 95], [49, 92]]); poly(g, '#e04040', [[44, 80], [50, 80], [44, 95], [36, 92]]); return; }
  if (girl) { collar(white ? '#ffffff' : tL, white ? edge : tS, [[34, 72], [48, 82], [42, 88], [29, 80]]); line(g, white ? edge : tS, 48, 84, 48, 96); P(g, dark(top, .4), 47, 90, 2, 2); return; }
  if (white) { collar('#ffffff', edge, [[36, 70], [48, 82], [39, 89], [29, 78]]); line(g, edge, 48, 84, 48, 96); P(g, '#9aa0bc', 50, 90, 2, 2); return; }
  collar(tL, tS, [[37, 70], [47, 78], [46, 85], [33, 79]]); line(g, dark(top, .42), 48, 80, 48, 96); P(g, dark(top, .5), 50, 86, 2, 2); P(g, dark(top, .5), 50, 93, 2, 2); line(g, tS, 62, 90, 74, 90); line(g, tS, 22, 90, 34, 90);
}
function bigEyes(g, l, expr, blink, girl, skS, skD) {
  const ink = '#3a2230', iris = l.name === 'Rine' ? '#8a5a44' : '#6e4a40', small = l.elder ? .62 : girl || l.young || l.soft ? 1 : .82;
  for (const [ex, s] of [[37, -1], [58, 1]]) {
    const ey = 49, rx = 4.4 * (small < 1 ? .86 : 1), ry = 6.6 * small;
    if (blink) { curve(g, ink, ex - 6, ey + 1, ex, ey + 4, ex + 6, ey + 1, 2); continue; }
    if (expr === 'smile') { curve(g, ink, ex - 6, ey + 3, ex, ey - 7, ex + 6, ey + 3, 2); P(g, ink, ex + s * 7, ey + 1); continue; }
    const wide = expr === 'surprised', ox = expr === 'shy' ? -2 : 0, oy = expr === 'shy' ? 1.5 : 0, up = wide ? ry + 2.6 : ry + 1;
    disc(g, '#fffaf2', ex, ey, rx + 1.8, wide ? ry + 1.6 : ry + .2); disc(g, ink, ex + ox, ey + oy, wide ? 2.8 : rx, wide ? 3.6 : ry);
    if (!wide) { disc(g, iris, ex + ox, ey + oy + ry * .36, rx - 1.2, ry * .5); disc(g, ink, ex + ox, ey + oy, 1.6, 2.2 * small); }
    P(g, '#ffffff', ex + ox - 2.5, ey + oy - ry + 2, 3, 3); P(g, '#ffe9d8', ex + ox + 1.5, ey + oy + ry * .4, 1, 2);
    curve(g, ink, ex - 6, ey - up + 4, ex, ey - up - 2, ex + 6, ey - up + 4, 2);
    if (girl) { P(g, ink, ex + s * 7, ey - up + 3, 2, 1); P(g, ink, ex + s * 7, ey - up + 5); }
    if (expr === 'sad') { P(g, skS, ex - 6, ey - ry - 1, 13, 2); line(g, ink, ex - 6, ey - ry + (s < 0 ? 3 : 1), ex + 6, ey - ry + (s < 0 ? 1 : 3), 2); P(g, '#bfe2ff', ex + s * 3, ey + ry, 3, 2); }
    if (l.elder) { line(g, skD, ex + s * 8, ey + 1, ex + s * 10, ey); line(g, skD, ex + s * 8, ey + 3, ex + s * 10, ey + 4); line(g, skS, ex - 4, ey + 7, ex + 4, ey + 7); }
  }
}
function bigMouth(g, expr, open) {
  const lip = '#9a4040', inside = '#7a2c34';
  if (open) { const w = expr === 'smile' ? 6 : 4, m = expr === 'surprised' ? 4 : 3; disc(g, inside, 47.5, 63.5, w, m); disc(g, '#ee8880', 47.5, 65, w - 1.6, m - 1.6); P(g, '#fff', 47.5 - w + 2, 61, w * 2 - 3, 1); }
  else if (expr === 'smile') { curve(g, lip, 40, 61, 47.5, 67, 55, 61); P(g, lip, 39, 60); P(g, lip, 55, 60); }
  else if (expr === 'sad') curve(g, lip, 42, 65, 47.5, 60, 53, 65);
  else if (expr === 'surprised') disc(g, inside, 47.5, 64, 2.6, 3);
  else if (expr === 'shy') { curve(g, lip, 43, 63, 45, 61, 47, 63); curve(g, lip, 47, 63, 49, 65, 52, 62); }
  else curve(g, lip, 43, 63, 47.5, 64.5, 52, 62.5);
}
function bust(l, expr, mouthOpen, blink) {
  const cv = mk(96, 96), g = cv.getContext('2d'), sk = l.skin || '#f0c8a0', skS = mix(dark(sk, .12), '#d87a6a', .22), skD = mix(dark(sk, .25), '#b85a50', .25);
  const h = l.hair || '#2b1d14', hs = dark(h, .36), hl = mix(lite(h, .18), '#c08a68', .3), girl = !!(l.long || l.braids || l.skirt), bald = l.elder && !l.bun;
  const hrx = bald ? 25 : girl ? 28.5 : 27, hry = girl ? 28 : 26;
  if (l.bun) { disc(g, h, 47.5, 11, 12, 9); P(g, hs, 38, 17, 20, 2); curve(g, hl, 40, 9, 46, 4, 54, 8); }
  if (l.long) { poly(g, h, [[19, 34], [14, 70], [17, 92], [30, 95], [66, 95], [79, 92], [82, 70], [77, 34]]); for (const x of [20, 25, 72, 77]) line(g, hs, x, 60, x - (x < 48 ? 1 : -1), 92); }
  disc(g, h, 47.5, 38, hrx, hry);
  clothes(g, l, girl, l.top || '#8a8a8a', sk, skS);
  for (const s of [-1, 1]) { disc(g, skS, 47.5 + s * 24, 50, 4, 6); disc(g, sk, 47.5 + s * 23, 50, 3, 5); }
  disc(g, sk, 47.5, 43, 23.5, 22); disc(g, sk, 47.5, 51, girl ? 20.5 : 21.5, girl ? 17.5 : 18.5);
  for (let y = 40; y < 69; y++) { const w = 20.5 * Math.sqrt(Math.max(0, 1 - ((y - 51) / 17.5) ** 2)); if (w > 4) P(g, skS, 47.5 + w - 3, y, 3, 1); }
  const bl = expr === 'shy' ? mix(sk, '#f4766e', .72) : expr === 'smile' ? '#f69a8c' : mix(sk, '#f07a70', .42);
  for (const x of [32, 63]) for (let y = 55; y < 61; y++) for (let q = -5; q <= 5; q++) if (q * q / 25 + (y - 57.5) ** 2 / 8 < 1 && (expr === 'shy' ? Math.abs(q) < 4 || (q + y) % 2 === 0 : (q + y) % 2 === 0)) P(g, bl, x + q, y);
  if (l.stubble) for (let y = 62; y < 69; y++) for (let x = 36; x < 60; x++) if ((x * 3 + y * 5) % 4 === 0 && (x - 47.5) ** 2 / 190 + (y - 60) ** 2 / 70 < 1) P(g, mix(sk, '#5a5058', .4), x, y);
  bigEyes(g, l, expr, blink, girl, skS, skD);
  for (const [ex, s] of [[37, -1], [58, 1]]) { const y = expr === 'surprised' ? 33 : expr === 'shy' ? 38 : 37, inn = expr === 'sad' ? -3 : expr === 'shy' ? -1 : 1; curve(g, l.elder ? dark(h, .2) : hs, ex - s * 5, y + inn, ex, y - 2, ex + s * 6, y + (expr === 'sad' ? 2 : 1), l.brows === 'thick' ? 3 : 2); }
  P(g, skD, 47, 56, 2, 1); P(g, skS, 46, 57, 2, 1); bigMouth(g, expr, mouthOpen);
  if (l.glasses) {
    const c = '#4e4452';
    for (const ex of [37, 58]) { for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; P(g, c, ex + Math.cos(a) * 9.4, 49 + Math.sin(a) * 9); } line(g, '#ffffff', ex - 5, 45, ex - 2, 42); }
    line(g, c, 46, 48, 49, 48); line(g, c, 24, 47, 28, 48); line(g, c, 67, 48, 71, 47);
  }
  // fringe: its shadow on the forehead first, then the hair itself, column by column
  for (let x = 25; x < 71; x++) P(g, skS, x, Math.round(bigFringe(l, x)), 1, 3);
  for (let x = Math.ceil(47.5 - hrx); x <= 47.5 + hrx; x++) {
    const t = Math.round(38 - hry * Math.sqrt(Math.max(0, 1 - ((x - 47.5) / hrx) ** 2))), b = Math.round(bigFringe(l, x)); if (b <= t) continue;
    P(g, h, x, t, 1, b - t);
    if (Math.abs(bigFringe(l, x + 1) - bigFringe(l, x - 1)) < 1.2 && b - t > 12 && x % 2) P(g, hs, x, b - 5, 1, 5);
    const a = Math.abs(x - 46) / 22; if (a < 1 && b - t > 10) P(g, hl, x, t + 7 + a * 3 + (x % 3), 1, 3 - (x % 2));
  }
  if (girl && !l.elder) for (const s of [-1, 1]) { const x = 47.5 + s * 25; poly(g, h, [[x - 4, 40], [x + 4, 40], [x + 3, l.long ? 78 : 60], [x - s, l.long ? 84 : 65], [x - 3, l.long ? 74 : 56]]); line(g, hs, x, 46, x, l.long ? 76 : 58); }
  if (l.braids) for (const s of [-1, 1]) {
    const x = 47.5 + s * 29;
    for (let i = 0; i < 6; i++) { const q = x + s * i * .5; disc(g, i % 2 ? hs : h, q, 62 + i * 5, 5.2, 3.8); line(g, hl, q - 2, 60 + i * 5, q + 1, 61 + i * 5); }
    P(g, '#e04048', x - 5 + s * 3, 90, 10, 4); P(g, '#ff8a84', x - 4 + s * 3, 90, 4, 1);
  }
  if (l.clip) { P(g, '#e8465a', 60, 25, 11, 4); P(g, '#ffb0b4', 61, 25, 5, 1); P(g, '#b02a40', 60, 28, 11, 1); }
  if (l.cap) { disc(g, l.cap, 47.5, 20, 29, 13); P(g, dark(l.cap, .25), 19, 24, 58, 6); disc(g, dark(l.cap, .45), 47.5, 31, 24, 4); disc(g, '#f5c84a', 47.5, 18, 3); P(g, RED, 46, 17, 3, 3); curve(g, lite(l.cap, .2), 26, 16, 40, 8, 54, 9, 2); }
  return outline(cv, .7, [58, 32, 46]);
}
function catBust(expr, mouthOpen, blink) {
  const cv = mk(96, 96), g = cv.getContext('2d'), c = '#9a93a0', d = '#746c7c', w = '#fbf3e6', ink = INK;
  disc(g, c, 48, 92, 26, 20); disc(g, w, 48, 92, 12, 16);
  for (const s of [-1, 1]) { poly(g, c, [[48 + s * 28, 40], [48 + s * 28, 10], [48 + s * 6, 26]]); poly(g, '#f2a8a4', [[48 + s * 24, 32], [48 + s * 24, 17], [48 + s * 13, 26]]); }
  disc(g, c, 48, 48, 31, 26); disc(g, w, 48, 59, 15, 12); for (const x of [40, 47, 54]) P(g, d, x, 23, 3, 10);
  for (const s of [-1, 1]) for (const y of [52, 57]) { line(g, d, 48 + s * 26, y, 48 + s * 31, y - 1, 2); line(g, w, 48 + s * 16, y + 3, 48 + s * 38, y * 2 - 52); }
  for (const x of [34, 62]) {
    if (blink || expr === 'smile') { curve(g, ink, x - 7, 48, x, blink ? 52 : 42, x + 7, 48, 2); continue; }
    disc(g, ink, x, 47, 8, 8); disc(g, '#f8da62', x, 47, 6.6, 6.6); disc(g, ink, x, 47, expr === 'surprised' ? 4.4 : 2, 5.6); P(g, '#fff', x - 3, 42, 3, 3);
  }
  poly(g, '#ee8890', [[45, 56], [52, 56], [48.5, 60]]);
  if (mouthOpen) disc(g, '#9a3a48', 48, 64, 3, 3); else { curve(g, ink, 41, 62, 45, 66, 48, 61); curve(g, ink, 48, 61, 51, 66, 55, 62); }
  return outline(cv, .7, [58, 32, 46]);
}
function portrait(who, l, expr, mouthOpen, blink) {
  const k = [who, expr, mouthOpen ? 1 : 0, blink ? 1 : 0].join('|'); if (cache[k]) return cache[k];
  const out = mk(96, 96), g = out.getContext('2d'); moodBg(g, expr);
  g.drawImage(l.cat ? catBust(expr, mouthOpen, blink) : bust({ ...l, name: who }, expr, mouthOpen, blink), 0, 0);
  return cache[k] = out;
}
Object.assign(A, { person, cat, portrait });
})(window.QART);
