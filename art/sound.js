// Sound of The Scent of 1986. Every sound is synthesised here: there are no audio files to load.
//   1. small DSP helpers      2. LIB: the recipe of each sound      3. engine: buses, loops, positions
//   4. WORLD: what each place sounds like, by hour and weather      5. story: scents, voices, choices, cues
// index.html only calls window.QSND (see the list at the bottom). To listen to the sounds one by one, open tools/sound-test.html. Nothing here reads or changes the game state.
(function soundModule(host) {
'use strict';
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ---------- 1. DSP helpers (plain arrays, so they also run outside a browser) ----------
let sr = 32000, seed = 1;
const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, U = (a, b) => a + R() * (b - a);   // own random numbers: the game's generator is never touched
const N = sec => new Float32Array(Math.ceil(sec * sr));
const mix = (a, b, at = 0, g = 1) => { let o = at * sr | 0; for (let i = 0; i < b.length && o < a.length; i++, o++) a[o] += b[i] * g; return a; };
const shape = (a, f) => { for (let i = 0; i < a.length; i++) a[i] *= f(i / sr); return a; };
function noise(sec, color) {
  const a = N(sec); let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < a.length; i++) {
    const w = R() * 2 - 1;
    if (color === 'pink') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; a[i] = (b0 + b1 + b2 + w * .1848) * .25; }
    else a[i] = w;
  }
  return a;
}
function filt(a, type, f, q = .707) {   // biquad; f may be a number or a function of time
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2; const moving = typeof f === 'function';
  const set = hz => { const w = TAU * clamp(hz, 20, sr * .46) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), n = 1 + al;
    if (type === 'lp') { b0 = b2 = (1 - c) / 2 / n; b1 = (1 - c) / n; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2 / n; b1 = -(1 + c) / n; } else { b0 = al / n; b1 = 0; b2 = -al / n; }
    a1 = -2 * c / n; a2 = (1 - al) / n; };
  if (!moving) set(f);
  for (let i = 0; i < a.length; i++) {
    if (moving && (i & 63) === 0) set(f(i / sr));
    const x = a[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] = y;
  }
  return a;
}
function ping(a, at, f, amp, dec, f2 = 0, gl = dec * 2, att = .0015) {   // one ringing partial; f2 = glide target
  const s = at * sr | 0, n = Math.min(a.length - s, (dec * 7 + att) * sr | 0), k = f2 ? Math.log(f2 / f) : 0, fall = Math.exp(-1 / (dec * sr)), an = att * sr;
  let x = amp, y = 0, c = 0, d = 0;   // a rotating point that shrinks: much cheaper than sin() and exp() per sample
  for (let i = 0; i < n; i++) {
    if (i === 0 || (k && (i & 15) === 0)) { const w = TAU * (k ? f * Math.exp(k * Math.min(1, i / sr / gl)) : f) / sr; c = Math.cos(w) * fall; d = Math.sin(w) * fall; }
    const nx = x * c - y * d; y = x * d + y * c; x = nx; a[s + i] += i < an ? y * i / an : y;
  }
}
function puff(a, at, dur, amp, type, f, q = .707, att = .004) {   // one filtered breath of noise
  const b = filt(noise(dur + .01), type, f, q), d = dur / 5;
  mix(a, shape(b, t => Math.min(1, t / att) * (t < att ? 1 : Math.exp(-(t - att) / d))), at, amp);
}
function voc(a, at, dur, f0, amp, forms, k = 12, env) {   // a throat: smooth pulses through a few formants (people, animals, creaking wood, engines)
  const n = dur * sr | 0, src = new Float32Array(n), out = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { ph += TAU * f0(i / n) / sr; src[i] = Math.exp(k * (Math.cos(ph) - 1)); }
  for (const [f, q, g] of forms) mix(out, filt(src.slice(), 'bp', f, q), 0, g);
  const e = env || (u => Math.sin(Math.PI * u) ** .6);
  for (let i = 0; i < n; i++) out[i] *= e(i / n);
  mix(a, out, at, amp);
}
const whistle = (a, at, dur, f1, f2, amp) => { let ph = 0; const s = at * sr | 0, n = Math.min(a.length - s, dur * sr | 0); for (let i = 0; i < n; i++) { const u = i / n; ph += TAU * (f1 + (f2 - f1) * u) / sr; a[s + i] += (Math.sin(ph) + .14 * Math.sin(2 * ph)) * amp * Math.sin(Math.PI * u) ** .8; } };
const line = (...p) => u => { for (let i = 1; i < p.length; i++) if (u <= p[i][0]) { const [a, x] = p[i - 1], [b, y] = p[i]; return x + (y - x) * (u - a) / (b - a || 1); } return p[p.length - 1][1]; };
const grains = (a, at, dur, n, amp, f1, f2, len = .012) => { for (let i = 0; i < n; i++) puff(a, at + R() * dur, U(len * .6, len * 1.4), amp * U(.3, 1), 'bp', U(f1, f2), 1.1, .001); };

// ---------- 2. the library ----------
// def(name, loudness in dB, variants, recipe, options): every result is levelled to the same loudness first, so the dB column IS the mix.
const LIB = {}, def = (name, db, n, make, o) => { LIB[name] = Object.assign({ db, n, make, cache: [], loop: 0, sr: 32000 }, o); };   // loop: seconds of crossfade at the seam; beat: a loop whose silence is part of the rhythm; tone: never detuned

// footsteps in cloth shoes
def('stepGrass', -19, 5, () => { const a = N(.24); puff(a, 0, .1, .5, 'bp', U(2300, 3000), .6, .014); puff(a, U(.045, .06), .1, .35, 'hp', 3600, .7, .02); ping(a, .004, U(86, 100), .5, .022); return a; });
def('stepDirt', -18, 5, () => { const a = N(.2); ping(a, 0, U(108, 124), 1, .026, 72); puff(a, 0, .05, .35, 'lp', 700); grains(a, .004, .07, 8, .22, 1400, 3800); return a; });
def('stepStone', -18, 5, () => { const a = N(.18); const d = U(.94, 1.06); ping(a, 0, 205 * d, .7, .014); ping(a, 0, 1180 * d, .14, .007); puff(a, 0, .05, .5, 'lp', 1100); grains(a, .01, .05, 3, .12, 2200, 4200); return a; });
def('stepWood', -17, 5, () => { const a = N(.3); const d = U(.93, 1.07); ping(a, 0, 168 * d, 1, .042); ping(a, 0, 312 * d, .5, .03); ping(a, 0, 610 * d, .2, .016); puff(a, 0, .04, .4, 'lp', 1200); return a; });
def('stepTile', -19, 5, () => { const a = N(.16); const d = U(.94, 1.06); ping(a, 0, 400 * d, .4, .009); ping(a, 0, 126 * d, .7, .018); puff(a, 0, .03, .45, 'bp', 1700, .8); return a; });
def('stepCarpet', -23, 4, () => { const a = N(.18); puff(a, 0, .09, .8, 'lp', 520, .7, .008); ping(a, 0, 88, .5, .02); return a; });
def('stepLeaves', -18, 5, () => { const a = N(.28); grains(a, 0, .14, 18, .4, 2200, 5200, .014); ping(a, .003, U(88, 100), .5, .024); puff(a, .01, .12, .25, 'bp', 3000, .6, .02); return a; });
def('stepWater', -15, 5, () => { const a = N(.42); puff(a, 0, .22, .5, 'bp', U(900, 1300), .6, .012); puff(a, .05, .24, .2, 'hp', 2600, .7, .03); for (let i = 0; i < 6; i++) { const f = U(420, 1100); ping(a, U(.02, .22), f, U(.1, .4), U(.014, .03), f * 1.5); } return a; });
def('stepPuddle', -20, 4, () => { const a = N(.26); puff(a, 0, .11, .4, 'bp', 2400, .6, .006); for (let i = 0; i < 3; i++) { const f = U(700, 1600); ping(a, U(.01, .1), f, U(.1, .3), .014, f * 1.4); } return a; });

// the notebook: pencil, paper, stamp
const scratch = (a, at, dur, f1, f2, amp) => mix(a, shape(filt(noise(dur), 'bp', t => f1 + (f2 - f1) * t / dur, 1.1), t => Math.sin(Math.PI * clamp(t / dur, 0, 1)) ** .5 * (.7 + .3 * Math.sin(t * 560 + 2 * Math.sin(t * 90)))), at, amp);
def('pencil', -20, 4, () => { const a = N(.12); scratch(a, .004, .06, 3000, U(3600, 4200), .6); ping(a, 0, 840, .25, .006); return a; });
def('underline', -17, 3, () => { const a = N(.3); scratch(a, 0, .17, 2400, U(3700, 4300), .7); ping(a, .19, 780, .35, .007); puff(a, .19, .03, .25, 'lp', 900); return a; });
def('scribble', -20, 4, () => { const a = N(1.1); let t = 0; while (t < .85) { const d = U(.05, .13); scratch(a, t, d, U(2400, 3600), U(2800, 4400), U(.4, .8)); t += d + U(.015, .07); } return a; });
def('page', -18, 4, () => { const a = N(.6), n = filt(noise(.5), 'hp', t => 900 + 2600 * t); mix(a, shape(n, t => .9 * Math.exp(-(((t - .1) / .06) ** 2)) + .5 * Math.exp(-(((t - .27) / .07) ** 2)) + .06 * Math.exp(-t * 5))); puff(a, .3, .06, .3, 'lp', 800); return a; });
def('paper', -20, 3, () => { const a = N(.3); grains(a, 0, .14, 12, .4, 1800, 4800, .02); puff(a, .02, .12, .3, 'hp', 2400, .7, .02); return a; });
def('tear', -18, 2, () => { const a = N(.6), n = filt(noise(.42), 'bp', t => 2200 + 3600 * t, .6); mix(a, shape(n, t => Math.min(1, t / .03) * (t < .34 ? 1 : Math.exp(-(t - .34) * 40)) * (.45 + .55 * Math.abs(Math.sin(t * t * 420 + t * 160))))); puff(a, .42, .1, .3, 'hp', 1800); return a; });
def('stamp', -13, 2, () => { const a = N(.4); ping(a, 0, 92, 1, .05, 66); ping(a, 0, 250, .4, .03); puff(a, 0, .07, .7, 'lp', 800); puff(a, .17, .03, .12, 'bp', 2400); return a; });

// coins, doors, desk
def('coin', -20, 4, () => { const a = N(.5); let t = 0; for (let i = 0; i < 3; i++) { const d = U(.95, 1.06), g = .8 ** i; ping(a, t, 4300 * d, .5 * g, .06); ping(a, t, 6150 * d, .35 * g, .045); ping(a, t, 8300 * d, .15 * g, .03); t += U(.05, .09); } return a; });
def('coinDown', -18, 4, () => { const a = N(.4); for (const t of [0, U(.08, .12)]) { ping(a, t, U(3900, 4300), .28, .035); ping(a, t, 5900, .14, .025); ping(a, t, U(215, 240), .6, .024); puff(a, t, .025, .3, 'lp', 1300); } return a; });
const creak = (a, at, dur, f1, f2, amp) => voc(a, at, dur, u => (f1 + (f2 - f1) * u) * (1 + .22 * Math.sin(u * 17 + 2 * Math.sin(u * 9))), amp, [[620, 5, 1], [1330, 7, .5], [2300, 8, .2]], 40, u => Math.sin(Math.PI * u) ** .8 * (.6 + .4 * Math.sin(u * 23)));
def('door', -14, 3, () => { const a = N(.95); ping(a, 0, 720, .3, .01); ping(a, 0, 1500, .12, .006); creak(a, .06, U(.36, .46), U(42, 50), U(70, 84), 1.5); ping(a, .6, 96, 1, .06, 74); ping(a, .6, 210, .4, .03); puff(a, .6, .09, .6, 'lp', 600); return a; });
def('doorShop', -16, 3, () => { const a = N(1.5); for (const [t, g] of [[0, 1], [.13, .6], [.31, .4], [.52, .22]]) { const d = U(.985, 1.015); ping(a, t, 2350 * d, .4 * g, .32); ping(a, t, 3890 * d, .22 * g, .2); ping(a, t, 6240 * d, .1 * g, .09); } ping(a, .62, 104, .6, .05, 80); puff(a, .62, .07, .35, 'lp', 600); return a; });
def('curtain', -17, 2, () => { const a = N(.8); puff(a, 0, .5, .7, 'bp', 900, .6, .12); puff(a, .2, .45, .5, 'lp', 600, .7, .12); return a; }, { sr: 16000 });
def('drawer', -16, 2, () => { const a = N(.6); mix(a, shape(filt(noise(.34), 'bp', 420, .8), t => Math.sin(Math.PI * t / .34) * (.7 + .3 * Math.sin(t * 240))), 0, 1.2); ping(a, .33, 150, .8, .04); ping(a, .33, 330, .35, .025); grains(a, .34, .12, 4, .2, 1800, 4200); return a; });
def('creak', -18, 3, () => { const a = N(.55); creak(a, 0, U(.3, .45), U(38, 52), U(60, 86), 1); return a; });
def('cloth', -22, 3, () => { const a = N(.5); puff(a, 0, .22, .6, 'bp', 1200, .5, .07); puff(a, .16, .24, .4, 'bp', 1700, .5, .08); return a; }, { sr: 16000 });
def('box', -20, 2, () => { const a = N(.8); mix(a, shape(filt(noise(.5), 'bp', 1700, .8), t => Math.sin(Math.PI * t / .5) ** .6 * (.4 + .6 * Math.abs(Math.sin(t * 210)))), 0, .8); puff(a, .55, .08, .5, 'lp', 500); return a; });

// scent, glass, flowers
def('stem', -19, 4, () => { const a = N(.36); ping(a, .02, U(1500, 2100), .3, .005); puff(a, .02, .015, .5, 'bp', 2600, 1); puff(a, .03, .18, .35, 'bp', U(3000, 3800), .6, .03); grains(a, .03, .12, 6, .2, 2600, 5200); return a; });
def('glass', -16, 1, () => { const a = N(2.6), f = 523.25; ping(a, 0, f, 1, .62, 0, 1, .006); ping(a, 0, f * 2, .26, .34, 0, 1, .004); ping(a, 0, f * 3.01, .1, .18); ping(a, 0, f * 5.42, .035, .06); puff(a, 0, .05, .05, 'hp', 3000); return a; }, { tone: 1 });   // C5, the voice of every scent
def('warm', -17, 1, () => { const a = N(4), f = 261.63; for (const [m, g, d] of [[1, 1, 1.3], [2, .4, 1.1], [3, .16, .8], [4, .05, .5], [1.498, .35, 1.2]]) { ping(a, 0, f * m, g * .6, d, 0, 1, .22); ping(a, 0, f * m * 1.003, g * .4, d, 0, 1, .26); } return a; }, { tone: 1, sr: 16000 });   // C4: the world coming back
def('cork', -16, 2, () => { const a = N(.3); creak(a, 0, .07, 120, 190, .5); ping(a, .08, 360, .9, .016, 640, .02); puff(a, .08, .03, .4, 'bp', 1300); return a; });
def('bottle', -15, 2, () => { const a = N(1.2); for (let i = 0; i < 9; i++) { const f = 380 + i * 62 + U(-30, 30); ping(a, i * .045 + U(0, .015), f, U(.3, .6), .022, f * 1.4); } ping(a, .5, 2640, .35, .22); ping(a, .5, 4080, .16, .12); ping(a, .56, 420, .5, .018, 300); return a; });
def('clink', -21, 4, () => { const a = N(.5), f = U(2300, 3200); ping(a, 0, f, .6, .07); ping(a, 0, f * 1.53, .35, .045); ping(a, 0, f * 2.31, .15, .02); if (R() > .5) { ping(a, .11, f * 1.06, .25, .05); } puff(a, 0, .01, .2, 'bp', 3000); return a; });
def('thermos', -18, 1, () => { const a = N(.7); creak(a, 0, .14, 90, 160, .5); ping(a, .16, 520, .8, .05, 470); ping(a, .16, 1060, .3, .03); puff(a, .18, .4, .16, 'bp', 1900, .6, .06); return a; });

// bells
const bell = (a, at, f, amp, parts) => { for (const [m, g, d] of parts) ping(a, at, f * m, amp * g, d); };
const BRONZE = [[1, 1, 2.1], [1.004, .5, 2], [2.02, .55, 1.4], [2.74, .4, 1], [4.07, .22, .5], [5.4, .12, .25], [6.8, .06, .12]], IRON = [[.5, .25, .4], [1, 1, .5], [2.5, .45, .3], [4.02, .2, .12], [6.1, .1, .05]];
def('temple', -15, 2, k => { const a = N(6.5); bell(a, 0, k ? 174.6 : 196, 1, BRONZE); puff(a, 0, .06, .5, 'lp', 600); return a; }, { tone: 1, sr: 16000 });
def('windbell', -24, 5, k => { const a = N(2.4), f = [1568, 1760, 2093, 2349, 1318][k]; for (const [t, g] of [[0, 1], [U(.16, .4), U(.2, .6)]]) { ping(a, t, f, .5 * g, .5); ping(a, t, f * 2.76, .16 * g, .2); ping(a, t, f * 5.1, .05 * g, .06); } return a; }, { tone: 1 });
def('schoolbell', -13, 1, () => { const a = N(3.6); for (let i = 0; i < 5; i++) { bell(a, i * .44 + U(0, .02), 930, i % 2 ? .75 : 1, IRON); puff(a, i * .44, .012, .3, 'bp', 2600); } return a; }, { tone: 1 });
const ring = (a, at, g, f = 2150) => { for (let i = 0; i < 9; i++) { const t = at + i * .036, e = g * Math.exp(-i / 6); ping(a, t, f, .4 * e, .13); ping(a, t, f * 1.32, .16 * e, .09); ping(a, t, f * 2.09, .2 * e, .07); ping(a, t, f * 3.1, .07 * e, .04); } };
def('bikebell', -21, 4, k => { const a = N(1.3), f = [2150, 1960, 2330, 2050][k]; ring(a, 0, 1, f); if (k !== 2) ring(a, .42, .8, f); return a; });
def('postbike', -17, 1, () => { const a = N(2.6); ring(a, 0, 1); ring(a, .52, .9); for (let i = 0; i < 5; i++) { whistle(a, 1.05 + i * .27, .07, 1650, 1950, .09); whistle(a, 1.14 + i * .27, .05, 1450, 1300, .05); ping(a, 1.02 + i * .27, 820, .06, .01); } return a; });

// people's things
def('chalk', -20, 4, () => { const a = N(1.2); let t = 0; for (let i = 0; i < 5; i++) { ping(a, t, U(1300, 1700), .4, .006); puff(a, t, .02, .3, 'lp', 1200); scratch(a, t + .01, U(.07, .15), 2600, U(2900, 3700), .35); t += U(.13, .27); } return a; });
def('tape', -17, 1, () => { const a = N(.7); ping(a, 0, 330, .8, .014); ping(a, 0, 1450, .35, .007); puff(a, 0, .015, .4, 'bp', 2400); ping(a, .1, 210, 1, .022); ping(a, .1, 980, .3, .008); puff(a, .12, .5, .05, 'hp', 3600, .7, .08); return a; });
def('abacus', -22, 4, () => { const a = N(1.1); let t = 0; const n = 4 + R() * 5 | 0; for (let i = 0; i < n; i++) { ping(a, t, U(1800, 2500), .5, .007); ping(a, t, U(3100, 3700), .25, .005); ping(a, t, 520, .16, .01); t += U(.05, .17); } return a; });
def('scissors', -24, 4, () => { const a = N(.9); let t = 0; for (let i = 0; i < 3; i++) { puff(a, t, .06, .6, 'bp', U(4600, 5800), 1.3, .024); ping(a, t + .035, U(3400, 4100), .3, .014); t += U(.16, .3); } return a; });
def('sewing', -21, 3, () => { const d = U(1.1, 1.9), a = N(d + .3); let t = 0; while (t < d) { const u = t / d; ping(a, t, U(640, 720), .45, .009); puff(a, t, .022, .4, 'bp', 2300, .8); ping(a, t + .03, 190, .3, .014); t += .088 + .09 * (1 - Math.min(1, u * 5)) + .12 * Math.max(0, u - .85); } mix(a, shape(filt(noise(d), 'bp', 480, .8), u => .16 * Math.sin(Math.PI * u / d))); return a; });
def('poststamp', -19, 3, () => { const a = N(.7); puff(a, 0, .04, .4, 'lp', 900); ping(a, 0, 180, .4, .02); ping(a, .23, 98, 1, .04); ping(a, .23, 270, .5, .024); puff(a, .23, .06, .6, 'lp', 900); return a; });
def('knock', -20, 3, () => { const a = N(.7); for (const t of [0, .14, .28].slice(0, 2 + R() * 2)) { const d = U(.97, 1.03); ping(a, t, 640 * d, .8, .018); ping(a, t, 1130 * d, .4, .01); ping(a, t, 320 * d, .3, .02); } return a; });   // the popsicle seller's wooden block
def('broom', -24, 3, () => { const a = N(1.5); for (const t of [0, U(.6, .7)]) mix(a, shape(filt(noise(.42), 'bp', u => 2800 + 2400 * u, .6), u => Math.sin(Math.PI * u / .42) ** 1.4), t, .7); return a; });
def('launder', -22, 3, () => { const a = N(2); for (let i = 0, t = 0; i < 3; i++, t += U(.4, .5)) { ping(a, t, U(190, 220), .9, .03); ping(a, t, 470, .3, .014); puff(a, t, .06, .5, 'lp', 1000); puff(a, t + .02, .12, .12, 'hp', 2200, .7, .02); } return a; });   // washing beaten on the river stones
def('potlid', -18, 2, () => { const a = N(1.1); for (const [t, g] of [[0, 1], [.07, .5]]) { ping(a, t, 1130, .4 * g, .1); ping(a, t, 1790, .28 * g, .07); ping(a, t, 2940, .14 * g, .04); } puff(a, .08, .85, .3, 'hp', 2400, .7, .16); return a; });
def('steamPuff', -22, 2, () => { const a = N(1.4); puff(a, 0, 1.2, .5, 'hp', 2200, .7, .2); for (let i = 0; i < 6; i++) { const f = U(200, 380); ping(a, U(0, .9), f, .25, .03, f * 1.4); } return a; });
def('sizzlePuff', -21, 2, () => { const a = N(1.5); puff(a, 0, 1.4, .4, 'hp', 3200, .7, .05); grains(a, 0, 1.1, 40, .25, 2600, 6500, .006); return a; });
const drop = (a, at, f, g, d = .03) => ping(a, at, f, g, d, f * 1.55, .03);
def('well', -18, 1, () => { const a = N(2.4); for (const [t, g] of [[0, 1], [.5, .35], [1, .13]]) { drop(a, t, 620, g, .05); drop(a, t + .09, 780, g * .5, .04); } return filt(a, 'lp', 1800); }, { sr: 16000 });
def('drip', -23, 5, () => { const a = N(.4); drop(a, 0, U(800, 1300), .8, .028); if (R() > .5) drop(a, U(.06, .12), U(1200, 1700), .35, .02); return a; });
const engine = (a, at, dur, f, amp, env) => { voc(a, at, dur, f, amp, [[95, 1, 1], [210, 1.4, .7], [430, 2, .25]], 6, env); mix(a, shape(filt(noise(dur, 'pink'), 'lp', 420), t => .5 * amp * env(t / dur)), at); };
def('bus', -14, 1, () => { const a = N(4.2); ping(a, 0, 210, .5, .03); puff(a, .02, .3, .28, 'bp', 2600, .6, .02); ping(a, .34, 130, .7, .05); engine(a, .45, 3.5, line([0, 25], [.3, 52], [.36, 34], [.75, 60], [1, 56]), 1.5, line([0, .3], [.2, 1], [.6, .9], [1, 0])); return a; }, { tone: 1, sr: 16000 });
def('truck', -22, 1, () => { const a = N(3.8); engine(a, 0, 3.7, line([0, 24], [.4, 33], [.5, 26], [1, 23]), 1, u => Math.sin(Math.PI * u) ** 1.2); return filt(a, 'lp', 500); }, { tone: 1, sr: 16000 });
def('radioTune', -21, 2, () => { const a = N(1.2), n = filt(noise(1), 'bp', t => 1200 + 900 * Math.sin(t * 7), .8); mix(a, shape(n, t => Math.min(1, t / .02) * (t < .7 ? .7 : .7 * Math.exp(-(t - .7) * 9)))); whistle(a, .12, .5, 1900, 640, .1); murmurs(a, .45, 1.1, 150, .8); return filt(filt(a, 'hp', 420), 'lp', 2700); });
def('shutter', -14, 1, () => { const a = N(.7); ping(a, 0, 1750, .5, .005); puff(a, 0, .018, .7, 'bp', 2600, .8); ping(a, .07, 620, .6, .01); puff(a, .07, .02, .5, 'bp', 1700, .8); puff(a, .005, .5, .12, 'hp', 3200, .7, .01); return a; });
const VOWEL = [[[740, 5, 1], [1240, 7, .5]], [[500, 5, 1], [880, 7, .6]], [[430, 5, 1], [1850, 9, .35]], [[360, 5, 1], [760, 7, .5]]];
function murmurs(a, from, to, f0, amp, sad) {   // speech with the words taken out
  let t = from; while (t < to) { const n = 3 + R() * 6 | 0; for (let i = 0; i < n && t < to; i++) { const d = U(.11, .22), p = f0 * (1.12 - .22 * i / n) * U(.96, 1.05); voc(a, t, d, u => p * (1 - .05 * u + (sad ? .03 * Math.sin(u * 14) : 0)), amp * U(.7, 1), VOWEL[R() * 4 | 0], 9); t += d * U(.92, 1.15); } t += U(.25, .7); }
}

// minigames
def('plop', -16, 3, () => { const a = N(.5); drop(a, 0, 400, 1, .04); puff(a, 0, .12, .25, 'bp', 1500, .6, .01); drop(a, .1, 700, .3, .025); return a; });
def('splash', -14, 2, () => { const a = N(.8); puff(a, 0, .4, .6, 'bp', 1200, .5, .012); puff(a, .04, .42, .3, 'hp', 2600, .7, .03); for (let i = 0; i < 12; i++) drop(a, U(.04, .5), U(420, 1200), U(.1, .4), .022); return a; });
def('bite', -13, 1, () => { const a = N(.4); drop(a, 0, 520, 1, .03); drop(a, .09, 660, .9, .03); puff(a, .08, .1, .2, 'bp', 1700, .6, .006); return a; });
def('link', -15, 3, () => { const a = N(.3); ping(a, 0, U(1180, 1300), .5, .03); ping(a, 0, 2900, .28, .02); ping(a, 0, 4600, .1, .01); ping(a, .006, 300, .7, .016); return a; });
def('slip', -17, 3, () => { const a = N(.4); for (let i = 0; i < 6; i++) { ping(a, i * .026, U(900, 1500), .35, .008); puff(a, i * .026, .01, .25, 'bp', 2700, .9); } ping(a, .18, 190, .7, .03); return a; });
def('hook', -16, 3, () => { const a = N(.6); grains(a, 0, .16, 9, .35, 1400, 3400, .02); ping(a, .15, 1680, .35, .03); ping(a, .15, 2600, .16, .02); creak(a, .17, .2, 60, 72, .3); return a; });
def('basket', -15, 2, () => { const a = N(.5); ping(a, 0, 102, 1, .05, 76); puff(a, 0, .08, .5, 'lp', 600); grains(a, .01, .2, 10, .25, 1500, 3600); return a; });
def('boom', -19, 5, () => { const a = N(1.9); ping(a, 0, U(64, 78), 1, .15, 44); ping(a, 0, 128, .4, .06, 80); puff(a, 0, .8, .9, 'lp', 300, .7, .01); for (let i = 0; i < 26; i++) { const t = U(.3, 1.3); puff(a, t, .012, .16 * (1.5 - t), 'bp', U(1500, 3200), 1, .001); } return filt(a, 'lp', 2200); }, { sr: 16000 });   // fireworks, far over the hill

// the choice
def('heart', -14, 1, () => { const a = N(.8); ping(a, 0, 66, 1, .07, 48); ping(a, 0, 132, .3, .03, 90); puff(a, 0, .05, .16, 'lp', 260); ping(a, .27, 58, .65, .06, 44); ping(a, .27, 118, .18, .025, 84); return a; }, { tone: 1, sr: 16000 });
def('gust', -20, 2, () => { const a = filt(noise(4.4, 'pink'), 'bp', t => 420 + 420 * Math.sin(Math.PI * t / 4.4) ** 2, .7); mix(a, shape(filt(noise(4.4), 'bp', 3800, .5), t => .18 * Math.sin(Math.PI * t / 4.4) ** 3)); return shape(a, t => Math.sin(Math.PI * t / 4.4) ** 1.6); }, { sr: 16000 });

// animals
def('rooster', -20, 2, k => { const a = N(2.3), F = [[1050, 2, 1], [2150, 3, .7], [3100, 4, .25]], d = k ? .93 : 1; voc(a, 0, .16, line([0, 500 * d], [1, 640 * d]), 1, F, 20); voc(a, .24, .2, line([0, 690 * d], [1, 730 * d]), 1, F, 20); voc(a, .5, .17, () => 770 * d, .9, F, 20); voc(a, .7, 1.15, line([0, 800 * d], [.18, 930 * d], [.5, 880 * d], [.8, 650 * d], [1, 470 * d]), 1.2, F, 20, line([0, 0], [.08, 1], [.6, .9], [1, 0])); return filt(a, 'lp', 3200); }, { sr: 16000 });
def('hen', -24, 5, k => { const a = N(1.2), F = [[880, 4, 1], [1850, 5, .5]]; let t = 0; for (let i = 0; i < 3 + k % 3; i++) { voc(a, t, U(.055, .085), line([0, U(320, 360)], [1, 255]), U(.6, 1), F, 22); t += U(.13, .24); } if (k === 4) voc(a, t, .3, line([0, 330], [.4, 560], [1, 380]), 1, F, 22); return a; });
def('duck', -24, 3, k => { const a = N(1); let t = 0; for (let i = 0; i < 2 + k; i++) { voc(a, t, .13, line([0, 270], [1, 205]), .8 ** i, [[1080, 5, 1], [2350, 6, .6]], 34); t += U(.19, .25); } return a; });
def('sparrow', -25, 7, () => { const a = N(1.1); let t = 0; const n = 2 + R() * 4 | 0, f = U(3500, 4300); for (let i = 0; i < n; i++) { const d = U(.04, .085); whistle(a, t, d, f * U(1, 1.2), f * U(.82, 1.05), U(.5, 1)); t += d + U(.05, .16); } return a; });
def('bulbul', -25, 5, () => { const a = N(1.4), P = [2093, 2349, 2637, 1760, 2794]; let t = 0; const n = 3 + R() * 3 | 0; for (let i = 0; i < n; i++) { const f = P[R() * 5 | 0], d = U(.08, .19); whistle(a, t, d, f * U(.94, 1), f * U(.98, 1.08), U(.6, 1)); t += d + U(.02, .09); } return a; });
def('dove', -23, 2, k => { const a = N(2.4), f = k ? 455 : 490; for (const [t, d, g] of [[0, .22, .7], [.34, .26, .8], [.72, .62, 1], [1.5, .24, .6]]) whistle(a, t, d, f * .95, f, g); return filt(a, 'lp', 900); }, { sr: 16000 });
def('cuckoo', -23, 2, k => { const a = N(1.6), d = k ? .96 : 1; [[0, .19, 932], [.25, .19, 880], [.5, .22, 784], [.8, .32, 698]].forEach(([t, l, f]) => whistle(a, t, l, f * d * 1.02, f * d * .98, .9)); return a; }, { tone: 1 });   // the four-note cuckoo of early summer
def('pecker', -25, 2, () => { const a = N(1.1); for (let i = 0; i < 11; i++) { const g = Math.sin(Math.PI * (i + 1) / 13); ping(a, i * .062, 830, .8 * g, .012); ping(a, i * .062, 1390, .3 * g, .007); } return a; });
def('frog', -23, 6, () => { const a = N(1.4); let t = 0; const f = U(74, 98), q = U(480, 640), n = 2 + R() * 3 | 0; for (let i = 0; i < n; i++) { voc(a, t, U(.12, .17), u => f * (1 + .25 * u), 1, [[q, 6, 1], [q * 2.1, 8, .5]], 26); t += U(.23, .3); } return a; });
def('dog', -27, 2, k => { const a = N(1.2); for (let i = 0, t = 0; i < 2 + k; i++, t += U(.28, .4)) { voc(a, t, .13, line([0, 250], [.3, 330], [1, 190]), 1, [[680, 2, 1], [1450, 3, .4]], 16); puff(a, t, .08, .25, 'bp', 900, .7); } return filt(a, 'lp', 1300); }, { sr: 16000 });
def('cat', -19, 2, k => { const a = N(.8), f = k ? 1.1 : 1; voc(a, 0, .55, line([0, 470 * f], [.35, 680 * f], [1, 400 * f]), 1, [[900, 3, 1], [1900, 4, .6], [3000, 5, .2]], 20, line([0, 0], [.15, 1], [.7, .7], [1, 0])); return a; });
def('cicada', -25, 3, k => { const d = 7.5, a = N(d), f = 4300 + k * 260; mix(a, filt(noise(d), 'bp', t => f + 380 * Math.min(1, t / 3), 6)); mix(a, filt(noise(d), 'bp', f * 1.48, 7), 0, .4); return shape(a, t => line([0, 0], [.3, .75], [.42, 1], [.62, .85], [1, 0])(t / d) ** 1.5 * (.6 + .4 * Math.sin(TAU * (34 + k * 3) * t)) * (.85 + .15 * Math.sin(t * 5.2))); });
def('cicada2', -26, 2, k => { const a = N(6.6); let t = 0; for (let i = 0; i < 9; i++) { const d = .56 - i * .012, g = Math.min(1, .35 + i * .12); mix(a, shape(filt(noise(d), 'bp', u => 3500 + 1300 * Math.sin(Math.PI * Math.min(1, u / d * 1.1)), 6), u => Math.sin(Math.PI * Math.min(1, u / d)) * (.65 + .35 * Math.sin(u * 230))), t, g); t += d + .03; } const l = 6.5 - t; if (l > .3) mix(a, shape(filt(noise(l), 'bp', u => 4500 - 900 * u / l, 6), u => Math.exp(-u * 2.2) * Math.min(1, u / .05)), t, 1); return k ? filt(a, 'lp', 4600) : a; });   // "zhi-liao, zhi-liao"
def('cricket', -27, 1, () => { const a = N(7.4); const chirp = (t, f, n, gap, g) => { for (let i = 0; i < n; i++) whistle(a, t + i * gap, .019, f, f * .99, g * (.7 + .3 * i / n)); }; for (let t = .05; t < 6.9; t += U(.58, .66)) chirp(t, 4380, 3, .031, 1); for (let t = .3; t < 6.9; t += U(.9, 1.3)) chirp(t, 3870, 4, .028, .5); mix(a, filt(noise(7.4), 'bp', 5300, 12), 0, .22); return a; }, { loop: .4 });

// loops: water, wind, rain, rooms
const bubbles = (a, dur, n, f1, f2, g) => { for (let i = 0; i < n; i++) { const f = U(f1, f2); ping(a, R() * dur, f, g * U(.2, 1) ** 2, U(.012, .04), f * U(1.15, 1.5)); } };
def('river', -24, 1, () => { const d = 8, a = N(d); mix(a, filt(filt(noise(d, 'pink'), 'bp', t => 560 + 80 * Math.sin(t * 1.3), .8), 'hp', 260), 0, .55); mix(a, shape(filt(noise(d, 'pink'), 'bp', 1700, .6), t => .7 + .3 * Math.sin(t * 2.1 + Math.sin(t))), 0, .42); bubbles(a, d, 420, 420, 1500, .34); return filt(a, 'hp', 220); }, { loop: 1 });
def('wheel', -24, 1, () => { const a = N(8.6); mix(a, filt(filt(noise(8.6, 'pink'), 'bp', 1000, .7), 'hp', 300), 0, .4); for (let i = 0; i < 12; i++) { const t = i * .68; puff(a, t, .4, .35, 'bp', 1000, .7, .08); for (let j = 0; j < 5; j++) drop(a, t + U(0, .4), U(420, 1000), U(.05, .2), .024); if (i % 2 === 0) { ping(a, t, 138, .4, .05); ping(a, t, 270, .16, .03); } } creak(a, .9, 1, 50, 72, .7); creak(a, 4.9, 1.1, 66, 46, .7); return a; }, { loop: .44 });
def('wind', -27, 1, () => { const d = 10; return shape(filt(noise(d, 'pink'), 'lp', t => 420 + 200 * Math.sin(t * .9) + 90 * Math.sin(t * 2.3)), t => .62 + .38 * Math.sin(t * .8 + .9 * Math.sin(t * .37))); }, { loop: 2, sr: 16000 });
def('leaves', -29, 1, () => { const d = 9; const a = shape(filt(noise(d), 'bp', t => 3900 + 700 * Math.sin(t * .8), .5), t => .12 + .88 * Math.max(0, Math.sin(t * .75 + Math.sin(t * .4))) ** 2); grains(a, 0, d, 60, .18, 2800, 5200, .02); return a; }, { loop: 1.5 });
def('pines', -25, 1, () => { const d = 10; return shape(filt(noise(d, 'pink'), 'bp', t => 780 + 260 * Math.sin(t * .7) + 80 * Math.sin(t * 1.9), .7), t => .5 + .5 * Math.sin(t * .62 + Math.sin(t * .31)) ** 2); }, { loop: 2, sr: 16000 });
def('rain', -22, 1, () => { const d = 5.5, a = filt(filt(noise(d), 'lp', 5200), 'hp', 500); for (let i = 0; i < a.length; i++) a[i] *= .4; mix(a, filt(filt(noise(d, 'pink'), 'bp', 1100, .6), 'hp', 300), 0, .7); for (let i = 0; i < 420; i++) ping(a, R() * d, U(1600, 4800), U(.02, .2), .0035); return a; }, { loop: .5 });
def('roof', -22, 1, () => { const d = 6.5, a = filt(noise(d, 'pink'), 'lp', 820); for (let i = 0; i < 190; i++) { const f = U(620, 1700); ping(a, R() * d, f, U(.04, .3), U(.005, .016)); } return a; }, { loop: .5, sr: 16000 });
def('crowd', -27, 1, () => { const a = N(7.5); for (let v = 0; v < 8; v++) murmurs(a, U(0, .4), 7.3, v < 5 ? U(105, 165) : U(190, 260), U(.4, 1)); return filt(a, 'lp', 1300); }, { loop: .5, sr: 16000 });
def('weather', -24, 1, () => { const a = N(10.5); murmurs(a, .2, 10, 148, 1, true); mix(a, filt(noise(10.5), 'hp', 900), 0, .035); return filt(filt(a, 'hp', 420), 'lp', 2500); }, { loop: .4, sr: 16000 });   // the announcer who always sounds about to cry
def('steam', -29, 1, () => { const d = 5.5, a = shape(filt(noise(d), 'hp', 2600), t => .2 + .08 * Math.sin(t * 3)); for (let i = 0; i < 46; i++) { const f = U(170, 400); ping(a, R() * d, f, U(.1, .5), .03, f * 1.35); } return a; }, { loop: .5 });
def('sizzle', -26, 1, () => { const d = 4.5, a = filt(noise(d), 'hp', 3400); for (let i = 0; i < a.length; i++) a[i] *= .2; grains(a, 0, d, 150, .3, 2600, 6800, .006); return a; }, { loop: .4 });
def('clock', -27, 1, () => { const a = N(2); for (const [t, f] of [[0, 1], [1, .84]]) { ping(a, t, 2250 * f, .4, .006); ping(a, t, 880 * f, .5, .011); ping(a, t, 250, .35, .028); } return a; }, { beat: 1 });
def('fan', -29, 1, () => { const d = 4.4, a = shape(filt(filt(noise(d, 'pink'), 'bp', 520, .7), 'hp', 180), t => .72 + .28 * Math.sin(TAU * 12 * t)); for (let i = 0; i < a.length; i++) a[i] += .02 * Math.sin(TAU * 100 * i / sr) + .012 * Math.sin(TAU * 200 * i / sr); return a; }, { loop: .4, sr: 16000 });
def('projector', -26, 1, () => { const a = N(2); for (let i = 0; i < 48; i++) { ping(a, i / 24, i % 2 ? 1250 : 1120, .35, .004); puff(a, i / 24, .012, .3, 'bp', 2500, .8, .001); } for (let i = 0; i < a.length; i++) a[i] += .006 * Math.sin(TAU * 100 * i / sr); return a; }, { beat: 1 });
def('idle', -25, 1, () => { const a = N(3.4); engine(a, 0, 3.4, () => 25, 1, () => 1); return a; }, { loop: .4, sr: 16000 });
def('snore', -27, 1, () => { const a = N(5.5); voc(a, .2, 1.5, u => 46 + 9 * Math.sin(u * 9), 1, [[340, 3, 1], [880, 4, .3]], 26, u => Math.sin(Math.PI * u) ** 1.2); puff(a, 2.6, 1.3, .18, 'lp', 800, .7, .4); return a; }, { sr: 16000, beat: 1 });   // "a tractor with the noise left in"

// instruments for radios and the festival cassette player
def('huqin', -16, 1, () => { const a = N(1.8); voc(a, 0, 1.75, u => 440 * (1 + .012 * Math.sin(u * 60) * Math.min(1, u * 5)), 1, [[860, 2, 1], [1900, 3, .6], [2900, 4, .35]], 34, line([0, 0], [.04, 1], [.75, .8], [1, 0])); return a; }, { tone: 1 });   // A4
def('flute', -16, 1, () => { const a = N(2.6); let ph = 0; for (let i = 0; i < a.length; i++) { const t = i / sr; ph += TAU * 523.25 * (1 + .005 * Math.sin(t * 33) * Math.min(1, t * 2.5)) / sr; a[i] = (Math.sin(ph) + .3 * Math.sin(2 * ph) + .13 * Math.sin(3 * ph)) * Math.min(1, t / .06) * Math.min(1, (2.6 - t) / .5); } mix(a, filt(noise(2.6), 'bp', 2100, 1), 0, .04); return a; }, { tone: 1 });   // C5
def('keys', -17, 1, () => { const a = N(2); ping(a, 0, 261.63, 1, .55, 0, 1, .004); ping(a, 0, 523.25, .35, .4); ping(a, 0, 784.9, .14, .22); ping(a, 0, 3660, .04, .03); return a; }, { tone: 1, sr: 16000 });   // C4
def('clapper', -20, 2, () => { const a = N(.12); ping(a, 0, 1480, .8, .012); ping(a, 0, 2350, .3, .007); return a; });
def('gong', -20, 2, k => { const a = N(1.2), f = k ? 620 : 540; ping(a, 0, f, 1, .24, f * 1.2, .25); ping(a, 0, f * 1.52, .5, .16, f * 1.75, .2); ping(a, 0, f * 2.4, .25, .09); return a; });
def('brush', -26, 3, () => { const a = N(.2); puff(a, 0, .12, .6, 'bp', 3200, .6, .01); return a; });

// every sound is levelled (ear-weighted, loudest 50 ms for one-shots, average for loops) so the dB column stays meaningful
function loudness(a, loop) {
  const b = filt(filt(a.slice(), 'hp', 170, .6), 'lp', 8000, .6), w = sr * .05 | 0; let best = 0, sum = 0, all = 0;
  for (let i = 0; i < b.length; i++) { const e = b[i] * b[i]; sum += e; all += e; if (i >= w) sum -= b[i - w] * b[i - w]; if (sum > best) best = sum; }
  return Math.sqrt(loop ? all / b.length : best / w);
}
function render(name, k = 0) {
  const d = LIB[name]; if (d.cache[k]) return d.cache[k];
  sr = d.sr; seed = 7 + k * 7919; for (const c of name) seed = (seed * 31 + c.charCodeAt(0)) % 2147483646 + 1;
  let a = filt(d.make(k), 'hp', 55);
  if (d.loop) { const x = d.loop * sr | 0, n = a.length - x; for (let i = 0; i < x; i++) { const w = i / x; a[i] = a[i] * Math.sqrt(w) + a[n + i] * Math.sqrt(1 - w); } a = a.slice(0, n); }
  else { let pk = 0; for (const v of a) if (Math.abs(v) > pk) pk = Math.abs(v); let e = a.length; if (!d.beat) while (e > 400 && Math.abs(a[e - 1]) < pk * .0012) e--; a = a.slice(0, e); const f = Math.min(e, sr * .008) | 0; for (let i = 0; i < f; i++) a[a.length - 1 - i] *= i / f; }
  let e2 = 0; for (const v of a) e2 += v * v; const g = Math.min(.25 / (loudness(a, d.loop) || 1), d.loop ? .5 / (Math.sqrt(e2 / a.length) || 1) : 9e9); for (let i = 0; i < a.length; i++) a[i] *= g;
  d.cache[k] = { data: a, sr, buf: null }; return d.cache[k];
}

// ---------- 3. engine ----------
const db = v => 10 ** (v / 20), GAIN = 1;   // GAIN lifts the whole dB table over the game's master volume
let ctx = null, bus = null, verb = null, clock = 0, tickT = 0;
const vol = { music: .6, sfx: .75, amb: .7, muted: false }, log = [];
function init(c, master) {   // returns the gain the music plays into
  ctx = c; const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const lp = (f, to) => { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = .5; b.connect(to); return b; };
  bus = {}; bus.master = master;
  bus.musicLP = lp(2600, master); bus.musicDim = G(1, bus.musicLP); bus.music = G(vol.music, bus.musicDim);
  bus.sfx = G(vol.sfx, master); bus.amb = G(vol.amb, master);
  bus.dim = G(1, bus.amb);                                      // a held breath turns this down
  bus.air = lp(16000, bus.dim); bus.out = G(1, bus.air);       // the outdoors, heard through a wall when Max is inside
  bus.in = G(1.4, bus.dim);                                       // the room he is in
  verb = ctx.createConvolver(); const n = ctx.sampleRate * 1.9 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((R() * 2 - 1) - y) * (.5 - .38 * t); d[i] = i < ctx.sampleRate * .014 ? 0 : y * Math.exp(-t * 6.2); } }
  verb.buffer = ir; const back = G(.8, master); verb.connect(back);
  bus.sfxV = G(vol.sfx, verb); bus.ambV = G(vol.amb, verb); bus.dimV = G(1, bus.ambV);
  return bus.music;
}
function setVol(v) { Object.assign(vol, v); if (!bus) return; bus.music.gain.value = vol.music; bus.sfx.gain.value = bus.sfxV.gain.value = vol.sfx; bus.amb.gain.value = bus.ambV.gain.value = vol.amb; }
const ready = () => ctx && ctx.state === 'running';
function buffer(name, k) { const r = render(name, k); if (!r.buf) { r.buf = ctx.createBuffer(1, r.data.length, r.sr); r.buf.getChannelData(0).set(r.data); r.data = null; } return r.buf; }
const last = {};
function play(name, o = {}) {   // o: db, pan, rate, bus ('sfx' | 'out' | 'in'), verb 0..1, at (seconds from now)
  const d = LIB[name]; if (!d || !ready()) return null;
  let k = o.k; if (k === undefined) { k = Math.random() * d.n | 0; if (d.n > 1 && k === last[name]) k = (k + 1) % d.n; last[name] = k; }
  const s = ctx.createBufferSource(), g = ctx.createGain(), b = o.bus || 'sfx', t = ctx.currentTime + .005 + (o.at || 0);
  s.buffer = buffer(name, k); s.playbackRate.value = (o.rate || 1) * (d.tone ? 1 : 1 + (Math.random() - .5) * .07);
  g.gain.value = db(d.db + (o.db || 0)) * 4 * GAIN; s.connect(g);
  let end = g; if (o.pan) { end = ctx.createStereoPanner(); end.pan.value = clamp(o.pan, -1, 1); g.connect(end); }
  end.connect(o.to || bus[b]); if (o.verb) { const v = ctx.createGain(); v.gain.value = o.verb; end.connect(v); v.connect(b === 'sfx' ? bus.sfxV : bus.dimV); }
  s.start(t); if (o.len) { g.gain.setTargetAtTime(0, t + o.len, .05); s.stop(t + o.len + .4); }
  if (!o.quiet) { log.push(name); if (log.length > 400) log.shift(); } return s;
}
// loops that fade in and out: ask for them every tick, whatever nobody asks for fades away and is freed
const beds = {};
function bed(name, level, o = {}) {
  if (level < .004 && !beds[o.key || name]) return;
  const key = o.key || name, d = LIB[name], to = bus[o.bus || 'out']; let b = beds[key];
  if (!b) { const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = buffer(name, 0); s.loop = true; s.playbackRate.value = o.rate || 1; g.gain.value = 0; s.connect(g).connect(p).connect(to); s.start(0, Math.random() * s.buffer.duration); b = beds[key] = { s, g, p, name }; }
  b.want = db(d.db + (o.db || 0)) * 4 * GAIN * level; b.seen = clock; b.g.gain.setTargetAtTime(b.want, ctx.currentTime, o.slow || .45); b.p.pan.setTargetAtTime(clamp(o.pan || 0, -.8, .8), ctx.currentTime, .12);
}
function sweepBeds() { for (const k in beds) { const b = beds[k]; if (b.seen === clock) continue; if (!b.off) { b.off = clock; b.g.gain.setTargetAtTime(0, ctx.currentTime, .4); } else if (clock - b.off > 3) { b.s.stop(); b.p.disconnect(); delete beds[k]; } } for (const k in beds) if (beds[k].seen === clock) beds[k].off = 0; }
// where a thing stands relative to Max: [loudness 0..1, pan]
const near = (st, x, y, r) => { const dx = x - st.x, dy = y - st.y, d = Math.hypot(dx, dy); return d >= r ? [0, 0] : [(1 - d / r) ** 1.7, clamp(dx / 11, -.75, .75)]; };
const WATERY = { 2: 1, 21: 1 };
function nearestWater(st) {
  const x0 = st.x | 0, y0 = st.y | 0, r = 13; let best = 1e9, bx = 0;
  for (let y = Math.max(0, y0 - r); y <= Math.min(st.H - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(st.W - 1, x0 + r); x++) if (WATERY[st.tile[y * st.W + x]]) { const dx = x + .5 - st.x, dy = y + .5 - st.y, d = dx * dx + dy * dy; if (d < best) { best = d; bx = dx; } }
  const d = Math.sqrt(best); return d >= r ? [0, 0] : [(1 - Math.max(0, d - .7) / r) ** 2, clamp(bx / 11, -.7, .7)];
}

// small speakers: the village TV, shop radios, the festival cassette player. Original tunes only, no voices.
const PENT = [0, 2, 4, 7, 9], deg = d => 12 * Math.floor(d / 5) + PENT[(d % 5 + 5) % 5];
const BALLAD = { spb: .83, lead: [[0, 69, 1.5], [1.5, 72, .5], [2, 72, 1], [3, 69, 1], [4, 67, 1], [5, 65, .5], [5.5, 67, .5], [6, 69, 2], [8, 74, 1.5], [9.5, 72, .5], [10, 70, .5], [10.5, 69, .5], [11, 67, 1], [12, 67, 1], [13, 69, .5], [13.5, 67, .5], [14, 72, 2],
  [16, 69, 1.5], [17.5, 72, .5], [18, 77, 1], [19, 76, .5], [19.5, 74, .5], [20, 72, 1.5], [21.5, 69, .5], [22, 69, 2], [24, 74, 1], [25, 72, .5], [25.5, 70, .5], [26, 69, .5], [26.5, 67, .5], [27, 64, 1], [28, 65, 3.5]], chords: [[41, 57, 60, 65], [38, 57, 62, 65], [46, 58, 62, 65], [48, 58, 60, 64], [41, 57, 60, 65], [45, 57, 60, 64], [46, 58, 62, 65], [41, 57, 60, 65]], beats: 32 };
const OPERA = { spb: .46, lead: [[0, 4, 2], [2, 5, 1], [3, 4, 1], [4, 3, 2], [6, 2, 2], [8, 3, 1], [9, 2, 1], [10, 1, 1], [11, 0, 1], [12, 1, 3.6], [16, 2, 1], [17, 3, 1], [18, 5, 2], [20, 4, 1], [21, 3, 1], [22, 2, 1], [23, 3, 1], [24, 1, 2], [26, 2, 1], [27, 1, 1], [28, 0, 3.6]], clap: [0, 4, 8, 12, 14, 15, 16, 20, 24, 28, 30, 31], gong: [12, 13, 28, 29.5], beats: 48 };   // sixteen silent beats: the actors walk about
const spk = {};
function speaker(key, tune, level, pan, where = 'out') {   // returns how present it is, so the score can step back
  let s = spk[key];
  if (!s) { if (level < .01) return 0; const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); hp.type = 'highpass'; hp.frequency.value = 420; lp.type = 'lowpass'; lp.frequency.value = 2500; g.gain.value = 0; hp.connect(lp).connect(g).connect(p).connect(bus[where]); s = spk[key] = { in: hp, g, p, t: 0, beat: Math.random() * tune.beats | 0, tune }; }
  s.seen = clock; s.g.gain.setTargetAtTime(level, ctx.currentTime, .35); s.p.pan.setTargetAtTime(pan, ctx.currentTime, .12);
  if (s.t < ctx.currentTime) s.t = ctx.currentTime + .05;
  while (s.t < ctx.currentTime + .4) {   // one beat at a time
    const T = s.tune, b = s.beat, at = s.t - ctx.currentTime, n = (nm, m, ref, off, o) => play(nm, Object.assign({ rate: 2 ** ((m - ref) / 12), at: at + off * T.spb, to: s.in, quiet: 1 }, o));
    for (const [t, m, l] of T.lead) if (t >= b && t < b + 1) T === OPERA ? n('huqin', 67 + deg(m), 69, t - b, { len: l * T.spb * .9 }) : n('flute', m, 72, t - b, { len: l * T.spb * .95, db: -2 });
    if (T === BALLAD) { const c = T.chords[b / 4 | 0]; if (b % 4 === 0) n('keys', c[0] + 12, 60, 0, { db: -3 }); n('keys', c[1 + b % 3], 60, 0, { db: -6 }); n('keys', c[1 + (b + 1) % 3], 60, .5, { db: -8 }); if (b % 2) n('brush', 60, 60, 0); }
    else { for (const t of T.clap) if (t === b) n('clapper', 60, 60, 0); for (const t of T.gong) if (t >= b && t < b + 1) n('gong', 60, 60, t - b); }
    s.beat = (b + 1) % T.beats; s.t += T.spb;
  }
  return level;
}

// ---------- 4. the world ----------
const span = (h, a, b, f = 1) => clamp(Math.min((h - a) / f + 1, (b - h) / f + 1), 0, 1);   // 1 between a and b, fading f hours around it
// occasional sounds: [sound, seconds between, weight(st), options]. weight 0 = silent, lower = rarer
const far = (d, v = .3) => ({ db: d, verb: v, wide: 1 });
const NATURE = [
  ['sparrow', 4, 10, s => span(s.h, 6, 17.5) * (s.h < 10 ? 1 : .45), far(0, .12)], ['bulbul', 9, 22, s => span(s.h, 5.5, 11.5), far(-1, .25)], ['dove', 18, 40, s => span(s.h, 9, 17), far(-2, .35)],
  ['cicada', 8, 15, s => span(s.h, 7.5, 18.2, 1.5) * (s.h < 10 ? .55 : 1), far(0, .1)], ['cicada2', 14, 30, s => span(s.h, 10, 17.8), far(-1, .12)],
  ['frog', 2.4, 7, s => span(s.h, 18.8, 30, .6) * (.25 + .75 * s.water), far(0, .12)],
];
const EVENTS = {
  village: [['rooster', 20, 46, s => span(s.h, 5, 8.3, .6), far(0, .4)], ['dog', 45, 100, s => span(s.h, 19.8, 30, .4), far(0, .45)], ['broom', 18, 40, s => span(s.h, 6.5, 8.4, .4), { x: 14, y: 25, r: 16 }],
    ['launder', 14, 34, s => span(s.h, 6.5, 10.2, .5), { x: 30.6, y: 18, r: 17, verb: .25 }], ['bikebell', 40, 95, s => span(s.h, 7, 18.5), far(-5, .35)]],
  town: [['bikebell', 5, 15, s => span(s.h, 6.5, 19.5), far(-2, .2)], ['knock', 6, 13, s => span(s.h, 9, 18.5), { x: 14.3, y: 32, r: 13 }]],
  pine_ridge: [['cuckoo', 12, 28, s => span(s.h, 6, 18), far(0, .5)], ['pecker', 20, 46, s => span(s.h, 7, 17), far(0, .4)], ['bulbul', 9, 20, s => span(s.h, 6, 18), far(0, .4)]],
  lotus_creek: [['frog', 8, 20, () => 1, far(-2, .12)], ['cuckoo', 26, 60, s => span(s.h, 6, 17), far(-4, .5)]],
  tea_fields: [['cuckoo', 18, 40, s => span(s.h, 6, 17.5), far(-2, .45)], ['sparrow', 5, 12, s => span(s.h, 6, 18), far(0, .12)]],
  hill_shrine: [['windbell', 4, 11, () => 1, { x: 20.5, y: 8, r: 24, verb: .3 }], ['temple', 50, 90, s => span(s.h, 17, 19, .3), { x: 20.5, y: 9, r: 40, db: -3, verb: .5 }]],
  home: [['clink', 22, 50, s => s.here('Mom') ? 1 : 0, { x: 9.5, y: 6, r: 14 }], ['creak', 40, 90, () => 1, { db: -5 }]],
  lin: [['clink', 16, 40, () => 1, { x: 3.6, y: 5.6, r: 14 }], ['page', 18, 40, s => s.here('Rine') ? 1 : 0, { x: 9.4, y: 6.6, r: 12, db: -6 }]],
  school: [['chalk', 8, 18, s => s.lesson, { x: 6, y: 2.6, r: 18 }], ['scribble', 5, 13, s => s.lesson, { db: -6, wide: 1 }], ['page', 14, 34, s => s.lesson, { db: -7, wide: 1 }], ['creak', 22, 50, s => s.lesson, { db: -6, wide: 1 }]],
  shop: [['abacus', 9, 22, () => 1, { x: 5, y: 3.6, r: 14 }], ['clink', 26, 60, () => 1, { db: -3, wide: 1 }]],
  bookstore: [['page', 6, 15, () => 1, { db: -2, wide: 1 }]], postoffice: [['poststamp', 5, 13, () => 1, { x: 7.2, y: 3.8, r: 14 }]], maggie: [['sewing', 4, 10, () => 1, { x: 3.8, y: 3.5, r: 15 }]],
  flower: [['drip', 1.6, 5, () => 1, { x: 3, y: 3.4, r: 14 }]], barber: [['scissors', 2.6, 7, () => 1, { x: 7, y: 4, r: 14 }]], teahouse: [['clink', 3, 8, () => 1, { wide: 1 }], ['steamPuff', 12, 26, () => 1, { x: 7, y: 3.6, r: 14 }]], cinema: [['creak', 25, 60, () => 1, { db: -7, wide: 1 }]], photo: [['creak', 30, 70, () => 1, { db: -6 }]], deptstore: [['clink', 14, 34, () => 1, { db: -5, wide: 1 }]], cassettes: [['tape', 24, 55, () => 1, { x: 6, y: 4, r: 12, db: -5 }]],
};
const TOWNISH = { cinema: 1, photo: 1, bookstore: 1, deptstore: 1, postoffice: 1, maggie: 1, flower: 1, barber: 1, cassettes: 1, teahouse: 1 };
const timers = {}, critterT = new WeakMap();
function events(list, where, st, life, tag) {
  for (const [name, a, b, w, o] of list) {
    const key = tag + name, wt = w(st) * life; if (wt <= .02) { delete timers[key]; continue; }
    if (timers[key] === undefined) timers[key] = Math.random() * b * .6;
    if ((timers[key] -= tickT * wt) > 0) continue; timers[key] = a + Math.random() * (b - a);
    let g = 1, pan = o.wide ? (Math.random() - .5) * 1.3 : 0; if (o.x !== undefined && where !== 'far') { [g, pan] = near(st, o.x, o.y, o.r); if (g < .02) continue; }
    play(name, { db: (o.db || 0) + 20 * Math.log10(g), pan, bus: where === 'in' ? 'in' : 'out', verb: o.verb });
  }
}
const mixNow = { gain: 1, tempo: 1, thin: 0 };   // what the score should do; index.html reads it in beat()
let diegetic = 0, air = -1;
function world(st) {
  const inside = !st.out, home = inside ? (TOWNISH[st.map] ? 'town' : 'village') : st.map, night = span(st.h, 18.7, 30, .8), act = st.ch === 2 ? 0 : st.act;
  const life = [1.15, 1, .8, .55][act] * (st.festival ? 1.2 : 1), still = [1, 1, 1.15, 1.4][act];   // the summer thins out; what is left is wind
  const w = inside ? [0, 0] : nearestWater(st), wet = st.rain; st.water = w[0]; diegetic = 0;
  // walls: indoors the same village goes on, quieter and duller
  const want = held ? 420 : inside ? 900 : 16000; if (air !== want) { air = want; bus.air.frequency.setTargetAtTime(want, ctx.currentTime, held ? .35 : .25); }
  bus.out.gain.setTargetAtTime(inside ? .62 : st.ch === 2 ? 1.08 : 1, ctx.currentTime, .3);
  // beds
  if (w[0] > 0) bed('river', w[0] * (st.map === 'lotus_creek' ? .8 : 1), { pan: w[1], rate: st.map === 'town' ? .82 : 1 });
  bed('wind', (st.map === 'pine_ridge' || st.map === 'hill_shrine' ? 1.1 : .6) * still * (wet ? .6 : 1));
  if (!inside && !wet) bed('leaves', (st.map === 'town' ? .5 : st.map === 'tea_fields' ? 1.2 : .9) * still);
  if (st.map === 'pine_ridge' || st.map === 'hill_shrine') bed('pines', (st.map === 'pine_ridge' ? 1 : .55) * still);
  if (wet) { bed('rain', inside ? .5 : 1); if (inside) bed('roof', 1, { bus: 'in' }); events([['drip', 1.5, 5, () => 1, { wide: 1, db: inside ? 0 : -4 }]], inside ? 'in' : 'out', st, 1, 'wet'); }
  if (night > 0) { const q = night * (wet ? .25 : 1) * (home === 'town' ? .6 : 1); bed('cricket', q, { key: 'cricketL', pan: -.6 }); bed('cricket', q * .7, { key: 'cricketR', pan: .62, rate: .93 }); }
  if (!wet) events(NATURE, 'out', st, life * (home === 'town' ? .5 : 1), 'n:' + home);
  if (!wet || home === 'town') events(EVENTS[home] || [], inside ? 'far' : 'out', st, inside ? life * .5 : life * (wet ? .4 : 1), 'h:' + home);
  if (inside) events(EVENTS[st.map] || [], 'in', st, 1, 'r:' + st.map);
  // hens and ducks speak from where they are
  if (!inside) for (const c of st.critters) { let t = critterT.get(c); if (t === undefined) t = Math.random() * 9; t -= tickT; if (t <= 0) { t = 5 + Math.random() * 13; const duck = c.kind === 'duck', [g, pan] = near(st, c.x, c.y, 9); if (g > .03 && st.h < 19.5 && (duck || !wet)) play(duck ? 'duck' : 'hen', { db: 20 * Math.log10(g), pan, bus: 'out' }); } critterT.set(c, t); }
  const thing = (name, x, y, r, o = {}) => { const [g, pan] = near(st, x, y, r); if (g > 0) bed(name, g * (o.lvl || 1), { key: o.key || name, pan, bus: o.bus || (inside ? 'in' : 'out'), rate: o.rate }); };
  const set = (key, tune, x, y, r, lvl) => { const [g, pan] = near(st, x, y, r); if (g > .01 || spk[key]) diegetic = Math.max(diegetic, speaker(key, tune, g * lvl, pan, inside ? 'in' : 'out')); };
  if (st.map === 'village') {
    if (!wet && st.h >= 8 && st.h < 21.5 && !st.festival) set('tv', OPERA, 17.5, 24.2, 11, .32);
    if (st.festival) { set('party', BALLAD, 17, 24, 64, .6); thing('crowd', 16, 24, 26, { lvl: 1.5 }); thing('sizzle', 12, 23, 10); }
    else thing('crowd', 15.5, 23.5, 12, { lvl: .8 * life * span(st.h, 7.5, 20.5) * (wet ? .2 : 1) });
    if (st.ch === 1 && st.day === 10 && st.here('Uncle Zhao')) thing('weather', 16.4, 23.7, 12, { lvl: 1.4 });   // static on the square radio
  } else if (st.map === 'town') {
    bed('crowd', .75 * life * span(st.h, 7.5, 19.5) * (wet ? .3 : 1)); thing('idle', 5.5, 19.5, 11); thing('sizzle', 43, 32, 10, { lvl: span(st.h, 6, 19) }); thing('river', 23.5, 46, 11, { key: 'pond', rate: .8, lvl: .6 });
    if (st.h >= 8.5 && st.h < 20.5) set('tapeshop', BALLAD, 51, 26, 12, .5);
  } else if (st.map === 'lotus_creek') thing('wheel', 18, 9, 15, { lvl: 1.2 });
  else if (st.map === 'home') { bed('clock', .7, { bus: 'in', pan: -.3 }); if (st.here('Mom')) thing('steam', 10, 6, 13); if (st.here('Dad')) { if (st.h >= 21) thing('snore', 3, 4.6, 14); else thing('fan', 5, 4, 14); } if (st.h >= 18.5 && st.h < 20.7) thing('weather', 5, 6.4, 13); }
  else if (st.map === 'lin') { bed('clock', .8, { bus: 'in', pan: .3 }); if (!wet && st.h > 10 && st.h < 18) thing('fan', 6, 3, 12, { lvl: .7 }); }
  else if (st.map === 'school') { if (st.lesson) bed('crowd', .26, { bus: 'in' }); else bed('clock', .7, { bus: 'in' }); }
  else if (st.map === 'shop' || st.map === 'photo') bed('clock', .6, { bus: 'in', pan: .35 });
  else if (st.map === 'cinema') { bed('projector', .7, { bus: 'in' }); set('film', OPERA, 6.5, 1, 20, .28); }
  else if (st.map === 'deptstore') { bed('crowd', .6, { bus: 'in' }); set('counter', BALLAD, 5.5, 3.4, 12, .3); }
  else if (st.map === 'teahouse') { bed('crowd', .55, { bus: 'in' }); thing('steam', 7, 3.6, 12, { lvl: 1.5 }); }
  else if (st.map === 'cassettes') set('listen', BALLAD, 3, 3.6, 17, .85);
  else if (st.map === 'barber') set('barberradio', OPERA, 9, 2.5, 14, .2);
  else if (st.map === 'postoffice') bed('fan', .7, { bus: 'in' });
  for (const k in spk) if (spk[k].seen !== clock) { const s = spk[k]; s.g.gain.setTargetAtTime(0, ctx.currentTime, .2); if (clock - s.seen > 2) { s.p.disconnect(); delete spk[k]; } }
  // the score listens to Max's day
  let g = 1, tempo = 1, thin = 0;
  if (st.ch === 1) { tempo = [1, 1, .97, .92][st.act]; g *= [1, 1, .94, .82][st.act]; if (st.act === 3 && !st.festival) thin = .16; }
  if (wet) { g *= .8; tempo *= .95; } if (st.heavy) { g *= .55; tempo *= .88; thin = .34; } if (st.h >= 21 && !st.festival) g *= .75;
  if (st.mode === 'dialog' || st.mode === 'craft') g *= .72; if (st.mode === 'game') { g = .8; tempo = 1; thin = 0; }
  g *= 1 - clamp(diegetic * 2.2, 0, .9); if ((st.mode === 'fireworks' || st.mode === 'end') && !st.fireworks) g = 0;   // the quiet endings: wind and crickets only
  if (held || clock < musicBack) g = 0;
  if (g !== mixNow.gain) { mixNow.gain = g; bus.musicDim.gain.setTargetAtTime(g, ctx.currentTime, g === 0 ? .4 : slowBack > clock ? 4 : .9); }
  mixNow.tempo = tempo; mixNow.thin = thin;
}
function update(get) {   // called every frame; the real work happens ten times a second
  if (!ready()) return; const t = ctx.currentTime; if (t - clock < .1) return; tickT = Math.min(.5, t - clock); clock = t;   // the audio clock, so a slow frame rate never slows the sounds down
  const st = get(); if (st.bottle) carried = st.bottle.slice(); world(st); sweepBeds();
  if (held && (beatT -= tickT) <= 0) { beatT = 1.12; play('heart'); }
}

// ---------- 5. the story ----------
// footsteps, by the tile under the shoe (numbers = tile constants in index.html)
const GROUND = { 0: 'stepGrass', 3: 'stepGrass', 6: 'stepGrass', 7: 'stepLeaves', 8: 'stepGrass', 9: 'stepGrass', 18: 'stepGrass', 22: 'stepGrass', 1: 'stepDirt', 4: 'stepDirt', 11: 'stepDirt', 2: 'stepWater', 21: 'stepWater', 5: 'stepStone', 20: 'stepStone', 10: 'stepWood', 14: 'stepWood', 19: 'stepLeaves', 15: 'stepTile', 17: 'stepTile', 16: 'stepCarpet' };
function step(tile, o) { const s = GROUND[tile] || 'stepDirt', q = { db: (o.other ? -11 : -5) + (o.run ? 1.5 : 0) + (Math.random() - .5) * 3, pan: o.pan || 0, rate: o.other ? 1.12 : 1 }; play(s, q); if (o.rain && s !== 'stepWater') play('stepPuddle', Object.assign({}, q, { db: q.db - 2 })); }
// every scent is two or three notes. Jasmine, rose and osmanthus are one sentence when they stand together.
const SCENTS = { jasmine: [2, 3, 4], rose: [5, 4, 3], osmanthus: [2, 1, 0], lavender: [1, 2, 4], mint: [3, 6], tea: [-1, 0, 1], lotus: [0, 3], pine: [-1, 2], incense: [-5, 0], orange: [3, 2, 3], cedar: [-1, 0] };
let root = 0, carried = [];
const setRoot = m => { root = (m % 12 + 12) % 12; if (root > 6) root -= 12; };   // phrases sound in the key of the music that is playing
const glass = (d, at, v = 0) => play('glass', { rate: 2 ** ((deg(d) + root) / 12), at, db: v, verb: .35, quiet: 1 });
function phrase(list, o = {}) {
  const ks = Object.keys(SCENTS).filter(k => list.includes(k)), core = ['jasmine', 'rose', 'osmanthus'].every(k => ks.includes(k)), gap = o.gap || (core ? .34 : .19); let t = o.at || 0;
  for (const k of ks) { SCENTS[k].forEach((d, i) => { const end = core && k === 'osmanthus' && i === 2; glass(d, t, (o.db || 0) + (end ? 1 : 0)); t += gap * (k === 'incense' ? 2 : 1) * (core && i === 2 ? 1.5 : 1); }); if (!core) t += gap * .6; }
  if (core) { play('warm', { rate: 2 ** (root / 12), at: o.at || 0, db: -7, verb: .3, quiet: 1 }); play('warm', { rate: 2 ** (root / 12), at: t - gap * 1.5, db: -2, verb: .4, quiet: 1 }); }
  log.push('scent:' + ks.join('+')); return t;
}
// speech as a soft murmur: each person keeps their own pitch
const FORM = [[740, 1240], [500, 880], [440, 1750], [370, 780], [620, 1500]]; let wave = null, rough = null, syl = 0;
function murmur(f, o = {}) {
  if (!ready()) return; if (!wave) { const mk = p => { const n = 14, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 1 / i ** p; return ctx.createPeriodicWave(re, im); }; wave = mk(1.7); rough = mk(1.05); }
  const t = ctx.currentTime + .005, d = o.len || .115, [a, b] = FORM[(syl++ * 7 + (f | 0)) % 5], up = clamp((f / 240) ** .3, .85, 1.35), fall = o.ask ? 1.09 : .95;
  const s = ctx.createOscillator(), g = ctx.createGain(), b1 = ctx.createBiquadFilter(), b2 = ctx.createBiquadFilter(), g2 = ctx.createGain();
  s.setPeriodicWave(o.rough ? rough : wave); s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * fall, t + d);
  b1.type = 'lowpass'; b1.frequency.value = a * up * 1.25; b1.Q.value = 2.2; b2.type = 'bandpass'; b2.frequency.value = b * up; b2.Q.value = 4; g2.gain.value = .5;
  const v = .17 * (o.vol || 1) * (f < 240 ? 1.25 : f > 560 ? .8 : 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.setTargetAtTime(v * .7, t + .02, .03); g.gain.setTargetAtTime(0, t + d * .6, d * .2);
  s.connect(b1).connect(g); s.connect(b2).connect(g2).connect(g); g.connect(bus.sfx); s.start(t); s.stop(t + d * 2);
}
// one small sound that belongs to a person, when Max starts talking to them
const SIGN = { Rine: ['page', -3], 'Postman Chen': ['postbike', 0], Ling: ['tape', -1], Kang: ['truck', 4], Mom: ['potlid', -2], Dad: ['radioTune', -2], 'Teacher Wu': ['chalk', 0], Su: ['abacus', 1], 'Uncle Zhao': ['radioTune', -1], 'Uncle Lin': ['thermos', -2], 'Grandma Lin': ['clink', 1], Mei: ['pencil', 0], Zhang: ['paper', 0], Cat: ['cat', 0], Maggie: ['scissors', 1], 'Uncle Chen': ['scissors', 1], 'Boss Wu': ['tape', -1], 'Auntie Hua': ['clink', 1], 'Postmaster Zhou': ['poststamp', 0], 'Clerk Lin': ['page', -2], Photographer: ['creak', 0], Vendor: ['knock', 1], Driver: ['truck', 2], 'Egg woman': ['hen', 2] }, signT = {};
function sign(who) { const s = SIGN[who]; if (!s || signT[who] > clock) return; signT[who] = clock + 50; play(s[0], { db: s[1], verb: who === 'Kang' ? .3 : .06 }); }
// the big choices: the world holds its breath, then comes back. Whatever Max says gets the same note; silence only gets the wind.
let held = false, beatT = 0, musicBack = 0, slowBack = 0;
function hush() { if (!ready() || held) return; held = true; beatT = .9; for (const b of [bus.dim, bus.dimV]) b.gain.setTargetAtTime(.1, ctx.currentTime, .3); log.push('hush'); }
function release(how) {   // 'voice' | 'silence' | 'melody'
  if (!held) return; held = false; const slow = how === 'silence'; for (const b of [bus.dim, bus.dimV]) b.gain.setTargetAtTime(1, ctx.currentTime, slow ? 1.4 : .55);
  if (how === 'voice') play('warm', { rate: 2 ** (root / 12), verb: .4 }); if (how === 'melody') phrase(['jasmine', 'rose', 'osmanthus'], { at: .5, gap: .42 }); if (slow) play('gust', { bus: 'out', verb: .1 });
  musicBack = clock + (slow ? 26 : how === 'melody' ? 7 : 2.2); slowBack = musicBack + 14; log.push('release:' + how);
}
const rest = sec => { musicBack = Math.max(musicBack, clock + sec); slowBack = musicBack + 8; };   // the score waits a while
// narration that describes a sound also makes it. Matched on stage directions only, and only to play, never to change the text.
const CUES = [
  [/opens the bottle/i, () => { play('cork'); play('clink', { at: .1, db: -3 }); if (carried.length) phrase(carried, { at: .7, db: -1, gap: carried.length > 2 ? .36 : .26 }); }], [/square goes quiet/i, () => hush()], [/not going to say anything clever/i, () => hush()], [/first firefly rises/i, () => release('melody')],
  [/lights go down/i, 'projectorRoll'], [/bus smells like diesel|bus leaves with nobody/i, 'truck', 8], [/youtiao/i, 'sizzlePuff'], [/steamers hiss|steam curling|across her spoon|soy and steam/i, 'steamPuff'], [/float jumps/i, 'splash'], [/comes up empty/i, 'plop'], [/edge of the bell|bell rope/i, 'temple', -5],
  [/chalk ledge|do it on the board|blackboard is wiped/i, 'chalk'], [/writes? (it|something|on the label)|\(Rine adds|Rine's notebook|filled in the page/i, 'scribble'], [/notebook|\(reading\)|reads it twice|booklet|blank page/i, 'page'], [/chain (slips|on Dad)|four seconds|seated the chain/i, 'slip'],
  [/Cold mountain water/i, 'well'], [/sewing machine/i, 'sewing'], [/announcer|through static/i, 'radioTune'], [/laundry|ribbon|tissue parcel|sleeve/i, 'cloth'], [/thermos/i, 'thermos'], [/packing tape|paper boxes|suitcase/i, 'box'], [/mirrors, sandalwood/i, 'scissors'], [/Headphones|cassettes with the tape/i, 'tape'], [/enamel mugs|porcelain/i, 'clink'],
  [/postmarks/i, 'poststamp'], [/letter/i, 'paper'], [/flat river stones|smooth flat/i, 'plop'], [/Rain patters/i, 'drip'], [/pick a fistful/i, 'stem'], [/fill the bamboo crate/i, 'basket'],
]; let cueT = -9;
function cue(text) {
  const t = text.trim(); if (!ready() || !(t[0] === '(' || /clever/.test(t)) ) return;
  for (const [re, what, d] of CUES) if (re.test(t)) { if (typeof what !== 'function' && clock - cueT < .6) return; cueT = clock; if (typeof what === 'function') what(); else if (what === 'projectorRoll') { play('curtain'); for (let i = 0; i < 3; i++) play('projector', { at: .5 + i * 1.95, db: 2 - i * 4 }); } else play(what, { db: d || 0, verb: .06 }); return; }
}
// named moments in the interface and the minigames
const DO = {
  select: () => play('pencil'), confirm: () => play('underline'), save: () => play('stamp'), open: () => play('page'), close: () => play('paper'), next: () => play('pencil', { db: -9 }), drawer: () => play('drawer'), coin: () => play('coin'), coinDown: () => play('coinDown'),
  pickup: k => { play('stem'); if (SCENTS[k]) phrase([k], { at: .12 }); }, bottle: ks => { play('bottle'); if (ks) phrase(ks, { at: .75 }); }, scent: k => { if (SCENTS[k]) phrase([k], { gap: .13 }); },
  door: () => play('door', { verb: .08 }), doorShop: () => play('doorShop', { verb: .08 }), curtain: () => play('curtain'), trail: () => { for (let i = 0; i < 4; i++) play('stepLeaves', { at: i * .24, db: 1 - i * 2 }); play('gust', { db: -5 }); }, bus: () => play('bus'), sit: () => { play('cloth'); play('creak', { at: .15, db: -3 }); }, sleep: () => { play('cloth'); play('cloth', { at: .5, db: -3 }); }, morning: () => { play('tear'); play('rooster', { at: 1.1, db: -3, verb: .45 }); },
  bell: () => play('temple', { verb: .45 }), bike: at => play('postbike', { verb: .1, at }), tape: () => play('tape'), schoolbell: () => play('schoolbell', { verb: .25 }), boom: () => play('boom', { at: .35 + Math.random() * .25, pan: (Math.random() - .5) * 1.2, verb: .5 }),
  cast: () => play('plop', { db: -2 }), bite: () => play('bite'), splash: () => play('splash'), early: () => play('plop'), fly: n => { glass(2 + (n || 0) % 6, 0, -3); }, link: () => play('link'), slip: () => play('slip'), hook: () => play('hook'), creak: () => play('creak', { db: 2 }), basket: () => play('basket'), shutter: () => play('shutter'), miss: () => play('paper'),
};
const act = (kind, arg) => { if (!DO[kind]) return false; if (ready()) { DO[kind](arg); log.push('do:' + kind); } return true; };
// rendering takes two seconds or so of pure maths, so a worker built from this very function does it (works from file:// too)
const FIRST = ['river', 'wind', 'leaves', 'steam', 'clock', 'glass', 'warm', 'stepWood', 'stepGrass', 'stepDirt', 'stepStone', 'cicada', 'sparrow', 'rooster', 'door', 'crowd', 'pencil', 'underline', 'page', 'stem', 'cricket'];
const queue = () => [...FIRST, ...Object.keys(LIB).filter(k => !FIRST.includes(k))].flatMap(k => Array.from({ length: LIB[k].n }, (_, i) => [k, i]));
if (host.QSND_WORKER) { for (const [name, k] of queue()) { const r = render(name, k); host.postMessage({ name, k, data: r.data, sr: r.sr }, [r.data.buffer]); } host.postMessage({ done: 1 }); return; }
function warm(done) {
  try {
    const url = URL.createObjectURL(new Blob(['self.QSND_WORKER=1;(' + soundModule + ')(self);'], { type: 'text/javascript' })), w = new Worker(url);
    w.onmessage = e => { const m = e.data; if (m.done) { w.terminate(); URL.revokeObjectURL(url); return done && done('worker'); } const c = LIB[m.name].cache; if (!c[m.k]) c[m.k] = { data: m.data, sr: m.sr, buf: null }; };
    w.onerror = () => { w.terminate(); pieces(done); };
  } catch { pieces(done); }
}
function pieces(done) { const q = queue(); const go = () => { const t = performance.now(); while (q.length && performance.now() - t < 6) render(...q.shift()); q.length ? setTimeout(go, 24) : done && done('pieces'); }; setTimeout(go, 60); }

// sound is decoration: if something in here ever fails, the game must go on in silence
let failed = 0; const safe = f => (...a) => { try { return f(...a); } catch (e) { if (failed++ < 3) console.error('sound:', e && (e.stack || e.message) || e); } };
host.QSND = { init, setVol: safe(setVol), update: safe(update), play: safe(play), act: safe(act), step: safe(step), phrase: safe(phrase), murmur: safe(murmur), sign: safe(sign), cue: safe(cue), hush: safe(hush), release: safe(release), rest, setRoot, warm: safe(warm), mix: mixNow, get held() { return held; },
  debug: { LIB, SCENTS, DO, EVENTS, NATURE, CUES, render, log, beds, spk, loudness, bus: () => bus, speaker, BALLAD, OPERA, bed, sweepBeds, get carried() { return carried; } } };
})(window);
