// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School: every sound is made here, uncompressed, at 48,000 samples a second in 24-bit
// stereo. The Linux app saves them as WAV files; Windows and Android play them with Web Audio.
// Nothing is squeezed into MP3 or OGG. Every sound and tune is original.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
function MilitarySchoolSounds() {
var RATE = 48000, PI2 = Math.PI * 2;
function buf(sec) { var n = Math.max(1, Math.ceil(sec * RATE)); return { l: new Float32Array(n), r: new Float32Array(n) }; }
var seed = 1;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function noise() { return rnd() * 2 - 1; }
function put(b, i, v, pan) { if (i < 0 || i >= b.l.length) return; var p = pan || 0; b.l[i] += v * Math.min(1, 1 - p); b.r[i] += v * Math.min(1, 1 + p); }
function bandpass(f, q) {
  var w = PI2 * Math.min(f, RATE * 0.45) / RATE, a = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + a;
  var b0 = a / a0, b2 = -a / a0, a1 = -2 * c / a0, a2 = (1 - a) / a0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return function (x) { var y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
}
function lowpass(f) { var k = 1 - Math.exp(-PI2 * f / RATE), y = 0; return function (x) { y += k * (x - y); return y; }; }
function highpass(f) { var lp = lowpass(f); return function (x) { return x - lp(x); }; }
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function at(t) { return Math.floor(t * RATE); }
function mix(a, b2, k, off) { var o0 = at(off || 0), n = Math.max(a.l.length, b2.l.length + o0), o = buf(n / RATE); for (var i = 0; i < n; i++) { o.l[i] = (a.l[i] || 0); o.r[i] = (a.r[i] || 0); } for (var j = 0; j < b2.l.length; j++) { o.l[j + o0] += b2.l[j] * k; o.r[j + o0] += b2.r[j] * k; } return o; }
function loopify(b, fade) { var n = b.l.length, f = at(fade); for (var i = 0; i < f; i++) { var k = i / f; b.l[i] = b.l[i] * k + b.l[n - f + i] * (1 - k); b.r[i] = b.r[i] * k + b.r[n - f + i] * (1 - k); } return { l: b.l.subarray(0, n - f), r: b.r.subarray(0, n - f) }; }

// ---- Building blocks ------------------------------------------------------------------------------------------
// A burst of filtered noise. shape(t 0..1) gives the loudness.
function burst(b, t0, dur, f, q, vol, pan, shape) { var bp = bandpass(f, q), s0 = at(t0), n = at(dur); for (var i = 0; i < n; i++) { var k = i / n; put(b, s0 + i, bp(noise()) * vol * (shape ? shape(k) : Math.exp(-k * 6)), pan); } }
function sweep(b, t0, dur, f0, f1, q, vol, pan) { var s0 = at(t0), n = at(dur), bp = bandpass(f0, q); for (var i = 0; i < n; i++) { var k = i / n; if (i % 64 === 0) bp = bandpass(f0 + (f1 - f0) * k, q); put(b, s0 + i, bp(noise()) * Math.sin(Math.PI * k) * vol, pan); } }
function thump(b, t0, f, decay, vol, pan, noiseAmt) { var s0 = at(t0), n = at(Math.min(1.2, 6 / decay)), lp = lowpass(f * 4); for (var i = 0; i < n; i++) { var t = i / RATE; put(b, s0 + i, (Math.sin(PI2 * f * t * (1 - t * 0.6)) + lp(noise()) * (noiseAmt || 0.4)) * Math.exp(-t * decay) * vol, pan); } }
function click(b, t0, f, vol, pan, len) { var s0 = at(t0), n = at(len || 0.02), bp = bandpass(f, 2); for (var i = 0; i < n; i++) put(b, s0 + i, (bp(noise()) * 1.5 + noise() * 0.3) * Math.exp(-i / (n / 5)) * vol, pan); }
function tone(b, t0, dur, f, vol, pan, o) {
  o = o || {}; var s0 = at(t0), n = at(dur), ph = 0, f1 = o.to || f, atk = o.attack || 0.005, rel = o.release || 0.03;
  for (var i = 0; i < n; i++) {
    var t = i / RATE, k = i / n, fr = (o.exp ? f * Math.pow(f1 / f, k) : f + (f1 - f) * k) * (1 + (o.vib || 0) * Math.sin(PI2 * (o.vibRate || 6) * t));
    ph += PI2 * fr / RATE; var w = o.wave === "square" ? (Math.sin(ph) > 0 ? 0.6 : -0.6) : o.wave === "saw" ? ((ph / PI2) % 1) * 1.2 - 0.6 : o.wave === "tri" ? Math.asin(Math.sin(ph)) * 0.64 : Math.sin(ph);
    var e = Math.min(1, t / atk) * Math.min(1, (dur - t) / rel) * (o.decay ? Math.exp(-t * o.decay) : 1);
    put(b, s0 + i, w * e * vol, pan);
  }
}
// Instruments for the tunes.
function bell(b, t0, f, vol, pan, len) { var s0 = at(t0), n = at(len || 1.6); for (var i = 0; i < n; i++) { var t = i / RATE; put(b, s0 + i, (Math.sin(PI2 * f * t) * Math.exp(-t * 2.5) + 0.5 * Math.sin(PI2 * f * 2.76 * t) * Math.exp(-t * 5) + 0.3 * Math.sin(PI2 * f * 5.4 * t) * Math.exp(-t * 8)) * Math.min(1, i / 30) * vol, pan); } }
function box(b, t0, f, vol, pan) { var s0 = at(t0), n = at(1.2); for (var i = 0; i < n; i++) { var t = i / RATE; put(b, s0 + i, (Math.sin(PI2 * f * t) + 0.25 * Math.sin(PI2 * f * 4 * t) * Math.exp(-t * 12) + 0.1 * Math.sin(PI2 * f * 6.3 * t) * Math.exp(-t * 20)) * Math.exp(-t * 3.5) * Math.min(1, i / 20) * vol, pan); } }
function pluck(b, t0, f, vol, pan, dur, bright) {
  var N = Math.max(2, Math.round(RATE / f)), line = new Float32Array(N), s0 = at(t0), n = at(dur || 1.2), idx = 0, damp = bright || 0.5;
  for (var j = 0; j < N; j++) line[j] = noise();
  for (var i = 0; i < n; i++) { var a = line[idx], c = line[(idx + 1) % N]; line[idx] = (a * damp + c * (1 - damp)) * 0.996; put(b, s0 + i, a * vol * Math.min(1, (n - i) / 400), pan); idx = (idx + 1) % N; }
}
function piano(b, t0, f, vol, pan, dur) {
  var s0 = at(t0), n = at(dur || 1.4);
  for (var i = 0; i < n; i++) { var t = i / RATE, v = 0; for (var h = 1; h <= 6; h++) v += Math.sin(PI2 * f * h * (1 + 0.0004 * h * h) * t) * Math.exp(-t * (1.5 + h * 1.2)) / h; put(b, s0 + i, v * Math.min(1, i / 40) * Math.min(1, (n - i) / 600) * vol, pan); }
  click(b, t0, 2500, vol * 0.1, pan, 0.01);
}
function organ(b, t0, dur, f, vol, pan) { var s0 = at(t0), n = at(dur); for (var i = 0; i < n; i++) { var t = i / RATE, w = PI2 * f * t, e = Math.min(1, t / 0.02) * Math.min(1, (dur - t) / 0.05); put(b, s0 + i, (Math.sin(w) + 0.5 * Math.sin(2 * w) + 0.3 * Math.sin(3 * w) + 0.15 * Math.sin(4 * w)) * e * vol * 0.4, (pan || 0) + 0.2 * Math.sin(PI2 * 5 * t)); } }
function brass(b, t0, dur, f, vol, pan) { var s0 = at(t0), n = at(dur), y = 0, ph = 0; for (var i = 0; i < n; i++) { var t = i / RATE, e = Math.min(1, t / 0.04) * Math.min(1, (dur - t) / 0.06), fc = 400 + 3000 * Math.min(1, t / 0.08) * (0.6 + 0.4 * e), k = 1 - Math.exp(-PI2 * fc / RATE); ph += PI2 * f * (1 + 0.004 * Math.sin(PI2 * 5.5 * t)) / RATE; y += k * ((((ph / PI2) % 1) * 2 - 1) - y); put(b, s0 + i, y * e * vol, pan); } }
function bow(b, t0, dur, f, vol, pan, scratch) {
  var s0 = at(t0), n = at(dur), body = bandpass(1100, 1.2), body2 = bandpass(2800, 2), ph = 0;
  for (var i = 0; i < n; i++) { var t = i / RATE, e = Math.min(1, t / 0.08) * Math.min(1, (dur - t) / 0.06), fr = f * (1 + 0.006 * Math.sin(PI2 * 5.8 * t) * Math.min(1, t / 0.3)) * (scratch ? 1 + 0.02 * noise() : 1);
    ph += PI2 * fr / RATE; var saw = ((ph / PI2) % 1) * 2 - 1 + (scratch ? noise() * 0.25 : noise() * 0.04); put(b, s0 + i, (body(saw) * 1.6 + body2(saw) * 0.8 + saw * 0.15) * e * vol, pan); }
}
function marimba(b, t0, f, vol, pan) { var s0 = at(t0), n = at(0.6); for (var i = 0; i < n; i++) { var t = i / RATE; put(b, s0 + i, (Math.sin(PI2 * f * t) * Math.exp(-t * 7) + 0.3 * Math.sin(PI2 * f * 4 * t) * Math.exp(-t * 25)) * Math.min(1, i / 15) * vol, pan); } }
// Notes: [midi or [chord], beats, instrument]. Plays a tune.
function tune(notes, tempo, inst, vol, tail, pan) {
  var beat = 60 / tempo, total = 0; notes.forEach(function (x) { total += x[1]; });
  var b = buf(total * beat + (tail || 1)), t = 0;
  notes.forEach(function (x) {
    var ms = x[0] === null ? [] : Array.isArray(x[0]) ? x[0] : [x[0]], d = x[1] * beat, ins = x[2] || inst;
    ms.forEach(function (m) { var f = mtof(m), v = vol / Math.sqrt(ms.length);
      if (ins === "bell") bell(b, t, f, v * 0.5, pan); else if (ins === "box") box(b, t, f, v * 0.5, pan); else if (ins === "pluck") pluck(b, t, f, v * 0.5, pan, Math.max(0.6, d * 1.5)); else if (ins === "harp") pluck(b, t, f, v * 0.45, pan, 1.6, 0.35);
      else if (ins === "piano") piano(b, t, f, v * 0.5, pan, Math.max(0.5, d * 1.3)); else if (ins === "organ") organ(b, t, d * 0.95, f, v, pan); else if (ins === "brass") brass(b, t, d * 0.92, f, v * 0.35, pan);
      else if (ins === "bow") bow(b, t, d * 0.95, f, v * 0.3, pan); else if (ins === "marimba") marimba(b, t, f, v * 0.6, pan);
      else if (ins === "bassoon") tone(b, t, d * 0.7, f, v * 0.3, pan, { wave: "square", release: 0.04 }); else tone(b, t, d * 0.9, f, v * 0.4, pan); });
    t += d;
  });
  return b;
}
// A voice-like sound: a buzzing source shaped by the mouth (formants). Used for hums, giggles,
// "hm?", snores, laughs and babble. vowel: [F1, F2, F3].
var VOW = { a: [800, 1200, 2500], e: [450, 1900, 2600], i: [300, 2300, 3000], o: [500, 850, 2400], u: [350, 750, 2300], m: [260, 1100, 2300], uh: [600, 1300, 2400] };
function voice(b, t0, dur, f0, vowel, vol, pan, o) {
  o = o || {}; var V = VOW[vowel] || vowel, s0 = at(t0), n = at(dur), ph = 0, f1 = o.to || f0;
  var F = V.map(function (f, k) { return bandpass(f * (o.size || 1), k === 0 ? 5 : 8); }), g = [1, 0.6, 0.3], h = highpass(150);
  for (var i = 0; i < n; i++) {
    var t = i / RATE, k = i / n, fr = (f0 + (f1 - f0) * k) * (1 + (o.vib || 0.01) * Math.sin(PI2 * 5.5 * t)), e = Math.min(1, t / (o.attack || 0.03)) * Math.min(1, (dur - t) / (o.release || 0.05));
    ph += fr / RATE; var src = (ph % 1) * 2 - 1, br = noise() * (o.breath || 0.08);
    if (o.flutter) src *= 0.6 + 0.4 * Math.sin(PI2 * o.flutter * t);
    var v = 0; for (var j = 0; j < 3; j++) v += F[j](src + br) * g[j];
    put(b, s0 + i, h(v) * e * vol, pan);
  }
}
function babble(b, t0, dur, f0, vol, pan, fast) {
  var t = t0, end = t0 + dur, vs = ["a", "e", "i", "o", "u", "uh"];
  while (t < end - 0.1) { var d = (fast ? 0.05 : 0.09) + rnd() * (fast ? 0.06 : 0.14), f = f0 * (0.85 + rnd() * 0.35); voice(b, t, d, f, vs[Math.floor(rnd() * vs.length)], vol * (0.6 + rnd() * 0.4), pan, { to: f * (0.9 + rnd() * 0.2), attack: 0.01, release: 0.02 }); if (rnd() < 0.3) burst(b, t + d, 0.03, 4500, 2, vol * 0.3, pan); t += d + (rnd() < 0.2 ? 0.12 : 0.015); }
}
function giggle(b, t0, f0, vol, pan, count) { for (var k = 0; k < (count || 4); k++) { var t = t0 + k * 0.16; burst(b, t, 0.04, 2500, 1, vol * 0.25, pan, function (x) { return Math.sin(Math.PI * x); }); voice(b, t + 0.03, 0.1, f0 * (1.1 - k * 0.04), "i", vol, pan, { to: f0 * (0.95 - k * 0.04), breath: 0.25, attack: 0.01 }); } }
function laugh(b, t0, f0, vol, pan, count) { for (var k = 0; k < (count || 4); k++) { var t = t0 + k * 0.2; burst(b, t, 0.05, 1800, 1, vol * 0.3, pan, function (x) { return Math.sin(Math.PI * x); }); voice(b, t + 0.04, 0.13, f0 * (1.15 - k * 0.05), "a", vol, pan, { to: f0 * (1 - k * 0.05), breath: 0.2 }); } }

function glass(b, t0, f, vol, pan) { var s0 = at(t0), n = at(0.7); for (var i = 0; i < n; i++) { var t = i / RATE; put(b, s0 + i, (Math.sin(PI2 * f * t) + 0.6 * Math.sin(PI2 * f * 2.32 * t) * Math.exp(-t * 8) + 0.4 * Math.sin(PI2 * f * 3.9 * t) * Math.exp(-t * 14)) * Math.exp(-t * 6) * vol, pan); } click(b, t0, f * 1.5, vol * 0.4, pan, 0.005); }
function bubbles(dur, vol) { var b = buf(dur); for (var t = 0; t < dur - 0.1; t += 0.03 + rnd() * 0.09) { var f = 300 + rnd() * 900; tone(b, t, 0.04 + rnd() * 0.04, f, vol * (0.4 + rnd() * 0.6), rnd() - 0.5, { to: f * 2.2, exp: true, attack: 0.002, release: 0.01 }); } var lp = lowpass(200); for (var i = 0; i < b.l.length; i++) put(b, i, lp(noise()) * vol * 0.8, 0); return b; }
function chirps(b, t0, dur, vol) { for (var t = t0; t < t0 + dur; t += 0.5 + rnd() * 0.4) { var f = 4200 + rnd() * 500, p = rnd() * 1.6 - 0.8; for (var k = 0; k < 3; k++) tone(b, t + k * 0.05, 0.03, f, vol, p, { attack: 0.003, release: 0.01 }); } }
function roomTone(b, vol, f) { var lp = lowpass(f || 300); for (var i = 0; i < b.l.length; i++) { var v = lp(noise()) * vol; b.l[i] += v; b.r[i] += lp(noise()) * vol; } }
function splash() { var b = buf(1.4); burst(b, 0, 0.5, 900, 0.6, 1.0, 0, function (x) { return Math.exp(-x * 4); }); burst(b, 0, 0.35, 3000, 0.7, 0.6, 0.2); for (var k = 0; k < 18; k++) { var t = 0.1 + rnd() * 1.0, f = 700 + rnd() * 1400; tone(b, t, 0.04, f, 0.15, rnd() - 0.5, { to: f * 2, exp: true, attack: 0.001, release: 0.01 }); } return b; }
function chime(notes, vol) { var b = buf(notes.length * 0.12 + 1.5); notes.forEach(function (m, k) { bell(b, k * 0.12, mtof(m), vol || 0.4, 0); }); return b; }

// ---- Military School ------------------------------------------------------------------------------------------
var LETTERS = { A: ".-", D: "-..", E: ".", I: "..", K: "-.-", M: "--", N: "-.", O: "---", R: ".-.", S: "...", T: "-", U: "..-" };
function morse(code, unit) { var t = 0.05, b = buf(code.length * 4 * unit + 0.4); for (var k = 0; k < code.length; k++) { if (code[k] === " ") { t += unit * 2; continue; } var d = code[k] === "-" ? unit * 3 : unit; tone(b, t, d, 650, 0.6, 0, { attack: 0.006, release: 0.008 }); t += d + unit; } return b; }
function boots(b, t0, vol, pan) { burst(b, t0, 0.09, 700, 0.7, vol, pan); burst(b, t0 + 0.015, 0.12, 2600, 0.6, vol * 0.6, pan); thump(b, t0, 85, 32, vol * 0.8, pan, 0.6); for (var k = 0; k < 5; k++) click(b, t0 + 0.02 + rnd() * 0.1, 2500 + rnd() * 2500, vol * 0.3, (pan || 0) + rnd() * 0.3 - 0.15, 0.008); }
function snare(b, t0, vol, pan) { burst(b, t0, 0.13, 3800, 0.5, vol, pan, function (x) { return Math.exp(-x * 7); }); burst(b, t0, 0.05, 1500, 0.8, vol * 0.7, pan); thump(b, t0, 190, 45, vol * 0.5, pan, 0.3); }
function drums(b, t0, beat, bars, vol) { for (var q = 0; q < bars; q++) { var t = t0 + q * beat * 4; [0, 1, 2, 2.5, 3, 3.25, 3.5, 3.75].forEach(function (x, k) { snare(b, t + x * beat, vol * (k === 0 ? 1 : k > 4 ? 0.45 : 0.75), 0.15); }); [0, 2].forEach(function (x) { thump(b, t + x * beat, 62, 9, vol * 1.3, -0.1, 0.2); }); } }
function crowd(dur, vol) { var b = buf(dur), k; for (k = 0; k < dur * 130; k++) burst(b, rnd() * (dur - 0.1), 0.02, 900 + rnd() * 1800, 0.8, vol * (0.3 + rnd() * 0.7), rnd() * 1.8 - 0.9, function (x) { return Math.exp(-x * 9); }); for (k = 0; k < 9; k++) voice(b, 0.1 + rnd() * (dur - 1.4), 0.9, 180 + rnd() * 260, rnd() < 0.5 ? "e" : "a", vol * 0.35, rnd() * 1.6 - 0.8, { to: 260 + rnd() * 200, breath: 0.4, attack: 0.1, release: 0.4 }); return b; }
function rainy(dur, vol) { var b = buf(dur), hp = highpass(1800), hr = highpass(1500); for (var i = 0; i < b.l.length; i++) { b.l[i] = hp(noise()) * vol; b.r[i] = hr(noise()) * vol; } for (var k = 0; k < dur * 60; k++) click(b, rnd() * dur, 1500 + rnd() * 4000, vol, rnd() * 2 - 1, 0.01); return b; }
function windy(dur, vol, f0) { var b = buf(dur), bp = bandpass(f0, 1.5), lp = lowpass(500); for (var i = 0; i < b.l.length; i++) { var t = i / RATE; if (i % 64 === 0) bp = bandpass(f0 * (1 + 0.5 * Math.sin(t * 1.1) + 0.2 * Math.sin(t * 2.7)), 1.5); var v = (bp(noise()) * 1.2 + lp(noise()) * 0.7) * vol * (0.6 + 0.4 * Math.sin(t * 0.9 + 1)); put(b, i, v, 0.4 * Math.sin(t * 0.7)); } return b; }
function rumble(dur, vol) { var b = buf(dur), lp = lowpass(110), lp2 = lowpass(400); for (var i = 0; i < b.l.length; i++) { var t = i / RATE; put(b, i, (lp(noise()) * 4 + lp2(noise()) * 0.7) * vol * (0.7 + 0.3 * Math.sin(t * 13) * Math.sin(t * 3.1)), 0.3 * Math.sin(t * 1.3)); } return b; }
function fade(b, a, r) { var n = b.l.length; for (var i = 0; i < n; i++) { var k = Math.min(1, i / at(a)) * Math.min(1, (n - i) / at(r)); b.l[i] *= k; b.r[i] *= k; } return b; }
function frogs(b, t0, dur, vol) { for (var t = t0; t < t0 + dur - 0.3; t += 0.35 + rnd() * 0.35) voice(b, t, 0.2, 140 + rnd() * 60, "i", vol, rnd() * 1.6 - 0.8, { to: 110, flutter: 50 }); }
var G4 = 67, C5 = 72, E5 = 76, G5 = 79;
var M = {
  click: function () { var b = buf(0.06); click(b, 0, 1800, 0.6, 0, 0.02); return b; },
  good: function () { return chime([76, 81], 0.5); },
  bad: function () { var b = buf(0.5); tone(b, 0, 0.4, 150, 0.4, 0, { wave: "square", to: 120 }); return b; },
  tick: function () { var b = buf(0.12); click(b, 0, 2200, 0.8, 0, 0.03); tone(b, 0, 0.06, 1100, 0.3, 0, { decay: 40 }); return b; },
  tickhi: function () { var b = buf(0.12); click(b, 0, 3500, 0.8, 0, 0.03); tone(b, 0, 0.08, 1760, 0.5, 0, { decay: 30 }); return b; },
  beep: function () { var b = buf(0.1); tone(b, 0, 0.08, 780, 0.6, 0); return b; },
  lock: function () { var b = buf(0.12); tone(b, 0, 0.1, 1560, 0.6, 0); return b; },
  shot: function () { var b = buf(1.3); burst(b, 0, 0.06, 1800, 0.4, 2, 0, function (x) { return Math.exp(-x * 5); }); thump(b, 0, 70, 14, 1, 0, 1.2); burst(b, 0.12, 0.9, 500, 0.5, 0.35, 0.3, function (x) { return Math.exp(-x * 4); }); burst(b, 0.3, 0.8, 380, 0.5, 0.2, -0.5, function (x) { return Math.exp(-x * 4); }); return b; },
  target: function () { var b = buf(0.8); glass(b, 0, 1900, 0.6, 0); glass(b, 0.01, 2850, 0.3, 0); return b; },
  pushup: function () { var b = buf(0.4); thump(b, 0, 110, 30, 0.6, 0, 0.6); burst(b, 0.02, 0.25, 1500, 0.8, 0.3, 0, function (x) { return Math.sin(Math.PI * x); }); return b; },
  thump: function () { var b = buf(0.3); thump(b, 0, 95, 28, 0.9, 0, 0.5); return b; },
  breath: function () { var b = buf(1.4); burst(b, 0, 1.3, 900, 0.6, 0.6, 0, function (x) { return Math.sin(Math.PI * x); }); tone(b, 0, 0.8, 392, 0.15, 0, { attack: 0.1, release: 0.5 }); return b; },
  step_gravel: function () { var b = buf(0.3); boots(b, 0, 0.7, 0); return b; },
  splash: splash,
  climb: function () { var b = buf(0.9); thump(b, 0, 130, 25, 0.9, 0, 0.6); [0.2, 0.4, 0.6].forEach(function (t) { sweep(b, t, 0.15, 700, 1400, 1, 0.4, 0); thump(b, t + 0.1, 150, 40, 0.4, 0, 0.5); }); return b; },
  wire: function () { var b = buf(0.9); for (var k = 0; k < 9; k++) glass(b, k * 0.07 + rnd() * 0.03, 1400 + rnd() * 1500, 0.25, rnd() * 1.4 - 0.7); return b; },
  swing: function () { var b = buf(0.7); sweep(b, 0, 0.6, 250, 1100, 1.2, 0.8, 0); return b; },
  whistle: function () { var b = buf(1.1); tone(b, 0, 0.9, 2600, 0.4, 0, { vib: 0.035, vibRate: 38, attack: 0.02 }); tone(b, 0, 0.9, 2720, 0.2, 0, { vib: 0.03, vibRate: 41 }); burst(b, 0, 0.9, 2700, 1, 0.15, 0, function (x) { return 1 - x; }); return b; },
  heartbeat: function () { var b = buf(0.8); thump(b, 0, 60, 22, 0.9, 0, 0.1); thump(b, 0.28, 52, 24, 0.7, 0, 0.1); return b; },
  radio: function () { var b = buf(0.45); burst(b, 0, 0.35, 2500, 0.5, 0.5, 0, function (x) { return 1 - x; }); click(b, 0.37, 1800, 0.6, 0, 0.02); return b; },
  page: function () { var b = buf(0.5); sweep(b, 0.02, 0.35, 1500, 5000, 0.8, 0.4, 0.2); return b; },
  bus: function () { var b = buf(3); fade(b, 0.1, 0.1); var lp = lowpass(180); for (var i = 0; i < b.l.length; i++) { var t = i / RATE; put(b, i, (lp(noise()) * 2 + Math.sin(PI2 * 48 * t) * 0.4) * Math.min(1, t * 3) * Math.max(0, 1 - t / 2.2), 0); } burst(b, 1.8, 0.9, 5000, 0.5, 0.7, 0.3, function (x) { return Math.exp(-x * 5); }); return b; },
  // Bugle calls and drums. The calls are more than a hundred years old and belong to everybody.
  firstcall: function () { return tune([[G4, 0.33], [C5, 0.33], [E5, 0.34], [G5, 0.33], [G5, 0.33], [G5, 0.34], [E5, 0.33], [E5, 0.33], [E5, 0.34], [C5, 0.33], [E5, 0.33], [C5, 0.34], [G4, 1.6]], 112, "brass", 1.6, 0.6); },
  taps: function () { return tune([[G4, 1.5], [G4, 0.5], [C5, 4], [G4, 1.5], [C5, 0.5], [E5, 4], [G4, 0.66], [C5, 0.66], [E5, 1.3], [G4, 0.66], [C5, 0.66], [E5, 1.3], [G4, 0.66], [C5, 0.66], [E5, 3], [C5, 1.5], [E5, 0.5], [G5, 2.5], [E5, 1.5], [C5, 1.5], [G4, 4], [G4, 1.5], [G4, 0.5], [C5, 5]], 88, "brass", 1.2, 1); },
  charge: function () { return tune([[G4, 0.33], [C5, 0.33], [E5, 0.34], [G5, 0.75], [E5, 0.25], [G5, 2]], 130, "brass", 1.6, 0.6); },
  cadence: function () { var b = buf(4.4); drums(b, 0, 0.5, 2, 0.6); return b; },
  shipbell: function () { var b = buf(4); [0, 0.4, 1.3, 1.7].forEach(function (t) { bell(b, t, 1250, 0.5, 0, 2); }); return b; },
  // An original march, for graduations.
  march: function () {
    var mel = tune([[67, 0.5], [67, 0.5], [72, 1], [72, 0.75], [74, 0.25], [76, 1], [72, 1], [77, 1], [76, 0.5], [74, 0.5], [79, 2], [79, 0.5], [77, 0.5], [76, 1], [72, 0.75], [76, 0.25], [74, 1], [71, 1], [67, 0.5], [71, 0.5], [74, 0.5], [71, 0.5], [72, 2],
      [81, 1], [81, 0.5], [79, 0.5], [77, 1], [81, 1], [79, 1.5], [76, 0.5], [72, 2], [74, 1], [76, 0.5], [77, 0.5], [79, 1], [74, 1], [76, 0.5], [74, 0.5], [71, 1], [72, 2]], 120, "brass", 1.3, 1);
    var low = tune([[48, 1],[55, 1],[48, 1],[55, 1],[48, 1],[57, 1],[53, 1],[55, 1],[48, 1],[55, 1],[48, 1],[55, 1],[43, 1],[50, 1],[43, 1],[50, 1],[48, 1],[55, 1],[53, 1],[57, 1],[53, 1],[57, 1],[48, 1],[55, 1],[48, 1],[55, 1],[43, 1],[50, 1],[43, 1],[50, 1],[43, 1],[50, 1],[48, 1],[55, 1]], 120, "brass", 0.8, 1);
    var b = mix(mel, low, 0.8, 0.5); drums(b, 0.5, 0.5, 8, 0.3); return b; },
  fanfare: function () { return tune([[[60, 67, 72], 0.5], [[60, 67, 72], 0.25], [[60, 67, 72], 0.25], [[64, 72, 76], 0.75], [[62, 71, 74], 0.25], [[64, 72, 79], 2]], 120, "brass", 1.6, 0.8); },
  ribbon: function () { return chime([72, 76, 79, 84], 0.5); },
  cheer: function () { return fade(crowd(3.6, 0.5), 0.2, 1.4); },
  // Alarms. Smoke: three beeps and a pause. Carbon monoxide: four quick beeps and a pause.
  smoke: function () { var b = buf(7.6); [0, 4].forEach(function (g) { [0, 1, 2].forEach(function (k) { tone(b, g + k, 0.5, 3150, 0.5, 0, { wave: "square" }); }); }); return b; },
  co: function () { var b = buf(6.4); [0, 5.6].forEach(function (g) { [0, 1, 2, 3].forEach(function (k) { tone(b, g + k * 0.2, 0.1, 3150, 0.5, 0, { wave: "square" }); }); }); return b; },
  siren: function () { var b = buf(6); tone(b, 0, 2, 180, 0.4, -0.1, { wave: "saw", to: 460, exp: true, attack: 0.4, release: 0.01 }); tone(b, 2, 2.2, 460, 0.4, -0.1, { wave: "saw", attack: 0.005, release: 0.01 }); tone(b, 4.2, 1.8, 460, 0.4, -0.1, { wave: "saw", to: 200, exp: true, attack: 0.005, release: 0.5 }); return b; },
  crossing: function () { var b = buf(4.4); for (var k = 0; k < 14; k++) bell(b, k * 0.3, k % 2 ? 1180 : 1080, 0.4, k % 2 ? 0.3 : -0.3, 0.5); return b; },
  backup: function () { var b = buf(4); for (var k = 0; k < 4; k++) tone(b, k, 0.5, 1250, 0.4, 0.2, { wave: "square" }); return b; },
  gashiss: function () { var b = buf(3), hp = highpass(4000); for (var i = 0; i < b.l.length; i++) put(b, i, hp(noise()) * 0.6, 0.1); return fade(b, 0.1, 0.4); },
  glassbreak: function () { var b = buf(1.4); burst(b, 0, 0.12, 5000, 0.5, 1.2, 0); for (var k = 0; k < 26; k++) glass(b, 0.03 + rnd() * 0.6, 2500 + rnd() * 4500, 0.2, rnd() * 1.4 - 0.7); return b; },
  // Weather and nature.
  thunder: function () { var b = rumble(4, 0.8); burst(b, 0.05, 0.4, 1200, 0.4, 0.9, -0.2, function (x) { return Math.exp(-x * 5); }); return fade(b, 0.02, 2.8); },
  rain: function () { return fade(rainy(3.4, 0.3), 0.3, 0.5); },
  windsound: function () { return fade(windy(3.6, 0.8, 420), 0.4, 0.6); },
  hail: function () { var b = buf(3.2); for (var k = 0; k < 130; k++) { var t = rnd() * 3; click(b, t, 1800 + rnd() * 2500, 0.3 + rnd() * 0.7, rnd() * 2 - 1, 0.02); tone(b, t, 0.04, 900 + rnd() * 900, 0.12, rnd() * 2 - 1, { decay: 60 }); } return b; },
  tornado: function () { return fade(mix(rumble(4.4, 1), windy(4.4, 0.7, 260), 1, 0), 1.2, 0.8); },
  fire: function () { var b = buf(3.4), lp = lowpass(400); for (var i = 0; i < b.l.length; i++) put(b, i, lp(noise()) * 0.35, 0); for (var k = 0; k < 90; k++) click(b, rnd() * 3.3, 1200 + rnd() * 3500, 0.3 + rnd() * 0.9, rnd() * 1.4 - 0.7, 0.012); return fade(b, 0.2, 0.4); },
  river: function () { return fade(mix(bubbles(3.4, 0.35), windy(3.4, 0.35, 900), 1, 0), 0.3, 0.5); },
  // The night watch.
  frogsound: function () { var b = buf(2.4); frogs(b, 0, 2.4, 0.5); return b; },
  owl: function () { var b = buf(2); [[0, 0.25], [0.45, 0.15], [0.7, 0.15], [1.05, 0.6]].forEach(function (x) { tone(b, x[0], x[1], 380, 0.4, 0.5, { to: 350, attack: 0.04, release: 0.08 }); }); return b; },
  truck: function () { var b = buf(3), lp = lowpass(150); for (var i = 0; i < b.l.length; i++) { var t = i / RATE; put(b, i, lp(noise()) * (1.4 + 0.5 * Math.sin(PI2 * 22 * t)) * Math.sin(Math.PI * t / 3), -0.6 + t * 0.4); } return b; },
  twig: function () { var b = buf(0.6); click(b, 0.05, 2600, 1, -0.5, 0.025); click(b, 0.09, 1700, 0.8, -0.5, 0.03); burst(b, 0.15, 0.3, 3000, 0.7, 0.15, -0.5, function (x) { return Math.sin(Math.PI * x); }); return b; },
  footsteps: function () { var b = buf(2.6); for (var k = 0; k < 5; k++) boots(b, 0.05 + k * 0.5, 0.25 + k * 0.12, 0.7 - k * 0.12); return b; },
  zipper: function () { var b = buf(0.9); for (var k = 0; k < 60; k++) click(b, k * 0.011, 2200 + k * 45, 0.5, 0.4, 0.006); return b; },
  cough: function () { var b = buf(1); [0, 0.35].forEach(function (t) { burst(b, t, 0.05, 1400, 0.6, 0.8, -0.3); voice(b, t + 0.02, 0.18, 150, "uh", 0.7, -0.3, { to: 100, breath: 1.4, attack: 0.005 }); }); return b; },
  whisper: function () { var b = buf(1.8); for (var t = 0; t < 1.5; t += 0.09 + rnd() * 0.12) burst(b, t, 0.09, 1500 + rnd() * 3500, 1.2, 0.5, 0.5, function (x) { return Math.sin(Math.PI * x); }); return b; },
  // Places, looped.
  amb_field: function () { var b = windy(9, 0.35, 380); chirps(b, 0, 8.8, 0.03); return loopify(b, 1); },
  amb_night: function () { var b = buf(9); roomTone(b, 0.1, 160); chirps(b, 0, 8.8, 0.04); frogs(b, 0, 8.8, 0.03); return loopify(b, 1); },
  amb_class: function () { var b = buf(9); roomTone(b, 0.12, 260); for (var t = 0; t < 9; t++) click(b, t, 3000, 0.1, 0.5, 0.01); return loopify(b, 1); },
  amb_rain: function () { return loopify(rainy(7, 0.2), 1); }
};
var MAKERS = M;
Object.keys(LETTERS).forEach(function (k) { M["morse_" + k] = function () { return morse(LETTERS[k], 0.11); }; });
M.morse_SOS = function () { return morse("... --- ...", 0.11); };
var SOUND_NAMES = Object.keys(MAKERS);
var LEVEL = { click: 0.3, tick: 0.55, tickhi: 0.65, beep: 0.6, lock: 0.65, amb_field: 0.16, amb_night: 0.16, amb_class: 0.1, amb_rain: 0.18, smoke: 0.4, co: 0.4, siren: 0.5, backup: 0.45, page: 0.4, breath: 0.5, step_gravel: 0.6, windsound: 0.6, gashiss: 0.45, bad: 0.5, good: 0.6, whistle: 0.5, crossing: 0.6 };
var GUIDE = { good: "right answer", bad: "wrong answer", tick: "one beat", tickhi: "the count before you begin", beep: "the target is on that side: move toward it", lock: "you are on the target: fire", ribbon: "you earned a ribbon", fanfare: "you passed something big", whistle: "a drill begins", smoke: "a smoke alarm: three beeps and a pause", co: "a carbon monoxide alarm: four beeps and a pause" };
var AMB = { amb_field: 1, amb_night: 1, amb_class: 1, amb_rain: 1 };

function normalize(b, peak) { var m = 0; for (var i = 0; i < b.l.length; i++) m = Math.max(m, Math.abs(b.l[i]), Math.abs(b.r[i])); if (m > 0) { var k = peak / m; for (var j = 0; j < b.l.length; j++) { b.l[j] *= k; b.r[j] *= k; } } return b; }
function make(name) { seed = 12345 + name.length * 977 + name.charCodeAt(0) * 31; var b = (MAKERS[name] || MAKERS.click)(); return normalize(b, LEVEL[name] || 0.8); }
function windTone(pos) { var b = buf(0.08), f = 330 * Math.pow(2, pos * 2); for (var i = 0; i < b.l.length; i++) { var t = i / RATE; put(b, i, Math.sin(PI2 * f * t) * Math.min(1, t / 0.005) * Math.min(1, (0.08 - t) * 60) * 0.3, 0); } return b; }
function wavBytes(b) {
  var n = b.l.length, out = new Uint8Array(44 + n * 6), v = new DataView(out.buffer);
  var w = function (o, s) { for (var i = 0; i < s.length; i++) out[o + i] = s.charCodeAt(i); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 6, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 6, true); v.setUint16(32, 6, true); v.setUint16(34, 24, true); w(36, "data"); v.setUint32(40, n * 6, true);
  for (var i = 0, o = 44; i < n; i++) for (var c = 0; c < 2; c++) { var x = Math.max(-1, Math.min(1, (c ? b.r : b.l)[i])), s = Math.round(x * 8388607); if (s < 0) s += 16777216; out[o++] = s & 255; out[o++] = (s >> 8) & 255; out[o++] = (s >> 16) & 255; }
  return out;
}
var LOOPS = Object.keys(AMB);
return { RATE: RATE, SOUND_NAMES: SOUND_NAMES, LOOPS: LOOPS, GUIDE: GUIDE, make: make, windTone: windTone, wavBytes: wavBytes };
}
var MSS = MilitarySchoolSounds();
if (typeof module !== "undefined") module.exports = MSS;
