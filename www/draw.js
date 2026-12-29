// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School: the pictures, drawn with a small "pen" that the Linux app (Cairo) and the web app
// (canvas) both provide: rect, circle, ring, line, poly, text.
// Pictures are only for sighted players: everything in them is also spoken.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). All drawings are original.
"use strict";
var MSDR = (function () {
var WHITE = [1, 1, 1], INK = [0.08, 0.1, 0.07], GOLD = [0.98, 0.8, 0.2], RED = [0.75, 0.14, 0.18], GREEN = [0.3, 0.75, 0.35], BLUE = [0.13, 0.22, 0.45], OLIVE = [0.33, 0.4, 0.22], DARK = [0.2, 0.25, 0.14], TAN = [0.72, 0.62, 0.44], SKIN = [[0.93, 0.76, 0.6], [0.55, 0.37, 0.25], [0.78, 0.58, 0.42]];
var ORANGE = [1, 0.75, 0.35];
function flag(p, x, y, h) {
  p.rect(x, y, h * 0.03, h, [0.75, 0.75, 0.78]); p.circle(x + h * 0.015, y, h * 0.03, GOLD);
  var fw = h * 0.6, fh = h * 0.34, i; for (i = 0; i < 13; i++) p.rect(x + h * 0.03, y + h * 0.04 + i * fh / 13, fw, fh / 13 + 0.6, i % 2 ? WHITE : RED);
  p.rect(x + h * 0.03, y + h * 0.04, fw * 0.4, fh * 7 / 13, BLUE); for (i = 0; i < 20; i++) p.circle(x + h * 0.03 + fw * (0.04 + (i % 5) * 0.08), y + h * 0.04 + fh * (0.07 + Math.floor(i / 5) * 0.12), h * 0.007, WHITE);
}
// A person: x is the middle, y the ground, s the height.
function person(p, x, y, s, o) {
  o = o || {}; var skin = SKIN[o.skin || 0], u = o.uniform || OLIVE, legs = o.legs || u, lift = o.step ? s * 0.06 : 0;
  p.rect(x - s * 0.09, y - s * 0.42 - (o.step < 0 ? lift : 0), s * 0.075, s * 0.4, legs); p.rect(x + s * 0.015, y - s * 0.42 - (o.step > 0 ? lift : 0), s * 0.075, s * 0.4, legs);
  p.rect(x - s * 0.11, y - s * 0.05 - (o.step < 0 ? lift : 0), s * 0.1, s * 0.05, INK); p.rect(x + s * 0.01, y - s * 0.05 - (o.step > 0 ? lift : 0), s * 0.1, s * 0.05, INK);
  p.rect(x - s * 0.12, y - s * 0.76, s * 0.24, s * 0.36, u); p.rect(x - s * 0.12, y - s * 0.44, s * 0.24, s * 0.03, INK); p.rect(x - s * 0.02, y - s * 0.445, s * 0.04, s * 0.04, GOLD);
  p.line(x - s * 0.13, y - s * 0.72, x - s * 0.17, y - s * 0.42, u, s * 0.06); p.circle(x - s * 0.17, y - s * 0.4, s * 0.03, skin);
  if (o.salute) { p.line(x + s * 0.13, y - s * 0.72, x + s * 0.24, y - s * 0.8, u, s * 0.06); p.line(x + s * 0.24, y - s * 0.8, x + s * 0.09, y - s * 0.93, u, s * 0.05); p.circle(x + s * 0.08, y - s * 0.94, s * 0.025, skin); }
  else { p.line(x + s * 0.13, y - s * 0.72, x + s * 0.17, y - s * 0.42, u, s * 0.06); p.circle(x + s * 0.17, y - s * 0.4, s * 0.03, skin); }
  for (var i = 0; i < Math.min(9, o.ribbons || 0); i++) p.rect(x + s * (0.02 + (i % 3) * 0.03), y - s * (0.7 - Math.floor(i / 3) * 0.022), s * 0.026, s * 0.016, [RED, GOLD, BLUE, GREEN, WHITE][i % 5]);
  if (o.cross) { p.rect(x - s * 0.08, y - s * 0.69, s * 0.07, s * 0.07, WHITE); p.rect(x - s * 0.055, y - s * 0.685, s * 0.02, s * 0.06, RED); p.rect(x - s * 0.075, y - s * 0.665, s * 0.06, s * 0.02, RED); }
  if (o.hair === "bun") { p.circle(x + s * 0.085, y - s * 0.86, s * 0.04, o.hairColor || [0.25, 0.15, 0.1]); p.circle(x, y - s * 0.88, s * 0.088, o.hairColor || [0.25, 0.15, 0.1]); }
  p.rect(x - s * 0.03, y - s * 0.8, s * 0.06, s * 0.06, skin); p.circle(x, y - s * 0.865, s * 0.075, skin);
  if (o.hat === "campaign") { p.rect(x - s * 0.14, y - s * 0.925, s * 0.28, s * 0.022, DARK); p.poly([[x - s * 0.07, y - s * 0.92], [x - s * 0.05, y - s * 1.0], [x + s * 0.05, y - s * 1.0], [x + s * 0.07, y - s * 0.92]], DARK); }
  else if (o.hat === "beret") { p.poly([[x - s * 0.085, y - s * 0.9], [x + s * 0.085, y - s * 0.9], [x + s * 0.13, y - s * 0.93], [x + s * 0.02, y - s * 0.97], [x - s * 0.07, y - s * 0.955]], INK); }
  else if (o.hat !== "none") { p.rect(x - s * 0.08, y - s * 0.955, s * 0.16, s * 0.05, o.hatColor || u); p.rect(x - s * 0.095, y - s * 0.91, s * 0.19, s * 0.018, INK); }
  p.circle(x - s * 0.026, y - s * 0.87, s * 0.009, INK); p.circle(x + s * 0.026, y - s * 0.87, s * 0.009, INK); p.line(x - s * 0.02, y - s * 0.83, x + s * 0.02, y - s * 0.83, [0.5, 0.2, 0.2], Math.max(1, s * 0.008));
}
var WHO = {
  colonel: { uniform: BLUE, hair: "bun", hairColor: [0.6, 0.6, 0.62], ribbons: 9, skin: 0 }, sergeant: { uniform: OLIVE, hat: "campaign", skin: 1, ribbons: 5 },
  doc: { uniform: TAN, legs: OLIVE, hair: "bun", cross: true, skin: 2, hat: "none" }, buddy: { uniform: [0.45, 0.47, 0.5], skin: 2, hat: "cap" }, narrator: null
};
function you(sc) { var st = sc.stage, u = [[0.45, 0.47, 0.5], OLIVE, OLIVE, BLUE][st]; return { uniform: u, hat: st === 3 ? "beret" : "cap", hair: sc.gender === "female" ? "bun" : "", ribbons: sc.ribbons, skin: 0 }; }
function place(p, sc, w, h, contrast) {
  var g = h * 0.78, i, sky = { gate: [0.6, 0.8, 0.95], field: [0.65, 0.82, 0.92], stage: [0.98, 0.86, 0.6], night: [0.05, 0.07, 0.18] }[sc.place];
  if (contrast) { p.rect(0, 0, w, h, [0, 0, 0]); p.rect(0, g, w, 3, WHITE); return g; }
  if (sc.place === "class" || sc.place === "room") {
    p.rect(0, 0, w, g, sc.place === "class" ? [0.9, 0.87, 0.76] : [0.8, 0.83, 0.78]); p.rect(0, g, w, h - g, [0.55, 0.4, 0.26]);
    if (sc.place === "class") { p.rect(w * 0.3, h * 0.1, w * 0.55, h * 0.48, [0.35, 0.22, 0.12]); p.rect(w * 0.31, h * 0.125, w * 0.53, h * 0.43, [0.12, 0.28, 0.2]); }
    else { p.rect(w * 0.1, g - h * 0.24, w * 0.4, h * 0.1, WHITE); p.rect(w * 0.18, g - h * 0.24, w * 0.32, h * 0.12, OLIVE); p.rect(w * 0.1, g - h * 0.34, w * 0.01, h * 0.34, INK); p.rect(w * 0.5, g - h * 0.34, w * 0.01, h * 0.34, INK); p.rect(w * 0.7, g - h * 0.6, w * 0.12, h * 0.6, [0.4, 0.45, 0.42]); p.circle(w * 0.805, g - h * 0.3, h * 0.015, INK); if ((sc.have || []).indexOf("plant") >= 0) { p.rect(w * 0.58, g - h * 0.1, w * 0.04, h * 0.1, RED); p.rect(w * 0.592, g - h * 0.28, w * 0.016, h * 0.18, GREEN); } if ((sc.have || []).indexOf("dog") >= 0) { p.circle(w * 0.6, g + h * 0.05, h * 0.06, TAN); p.circle(w * 0.64, g, h * 0.04, TAN); p.circle(w * 0.645, g - h * 0.005, h * 0.008, INK); } }
    return g;
  }
  p.rect(0, 0, w, g, sky);
  if (sc.place === "night") { for (i = 0; i < 40; i++) p.circle((i * 97 % 100) / 100 * w, (i * 53 % 60) / 100 * h, 1.4, WHITE); p.circle(w * 0.85, h * 0.18, h * 0.07, [0.95, 0.95, 0.85]); }
  else p.circle(w * 0.88, h * 0.18, h * 0.08, [1, 0.93, 0.6]);
  p.poly([[0, g], [w * 0.2, h * 0.5], [w * 0.42, g]], sc.place === "night" ? [0.08, 0.12, 0.14] : [0.5, 0.63, 0.5]); p.poly([[w * 0.25, g], [w * 0.55, h * 0.42], [w * 0.85, g]], sc.place === "night" ? [0.07, 0.1, 0.12] : [0.56, 0.69, 0.55]);
  p.rect(0, g, w, h - g, sc.place === "night" ? [0.1, 0.16, 0.1] : [0.42, 0.58, 0.3]);
  if (sc.place === "gate") { p.rect(w * 0.5, h * 0.38, w * 0.4, g - h * 0.38, [0.72, 0.68, 0.6]); p.poly([[w * 0.48, h * 0.38], [w * 0.7, h * 0.18], [w * 0.92, h * 0.38]], [0.45, 0.3, 0.22]); for (i = 0; i < 6; i++) p.rect(w * (0.53 + i * 0.06), h * 0.48, w * 0.03, h * 0.13, i % 2 ? [0.95, 0.9, 0.6] : [0.35, 0.45, 0.55]); p.rect(w * 0.67, h * 0.62, w * 0.06, g - h * 0.62, [0.35, 0.2, 0.12]); }
  if (sc.place === "stage") for (i = 0; i < 30; i++) p.rect((i * 71 % 100) / 100 * w, (i * 37 % 65) / 100 * h, w * 0.008, h * 0.02, [RED, GOLD, BLUE, WHITE, GREEN][i % 5]);
  return g;
}
function progress(p, V, w, h) { if (!V.n) return; p.rect(w * 0.03, h * 0.04, w * 0.3, h * 0.045, INK); p.rect(w * 0.033, h * 0.046, w * 0.294 * Math.min(1, V.done / V.n), h * 0.033, GREEN); p.text(V.done + " of " + V.n, w * 0.35, h * 0.08, h * 0.045, INK); }
function banner(p, t, w, h, c) { if (!t) return; var size = Math.min(h * 0.075, w * 1.45 / Math.max(12, t.length)); p.rect(w * 0.02, h * 0.86, w * 0.96, h * 0.125, INK); p.text(t, w * 0.5, h * 0.94, size, c || GOLD, "center"); }
function scene(p, sc, w, h, contrast) {
  var g = place(p, sc, w, h, contrast), V = sc.live, me = you(sc), i, ink = contrast || sc.place === "night" ? WHITE : INK, s;
  if (!V) {
    s = h * 0.62;
    if (sc.place === "gate") { flag(p, w * 0.12, h * 0.1, h * 0.7); person(p, w * 0.36, h * 0.92, s, Object.assign({ salute: true }, me)); if (sc.rank) p.text(sc.rank, w * 0.36, h * 0.985, h * 0.06, ink, "center"); }
    else if (sc.place === "stage") { flag(p, w * 0.05, h * 0.08, h * 0.74); for (i = 0; i < 7; i++) person(p, w * (0.34 + i * 0.09), h * 0.93, s * (i === 3 ? 1.08 : 0.92), i === 3 ? Object.assign({ salute: true }, me) : { uniform: me.uniform, skin: i % 3, hair: i % 2 ? "bun" : "", hat: me.hat }); }
    else if (sc.place === "room") person(p, w * 0.9, h * 0.95, s, me);
    else {
      if (WHO[sc.who]) person(p, w * 0.16, h * 0.95, h * 0.82, WHO[sc.who]);
      if (sc.text) p.text(sc.text, w * 0.575, h * 0.36, Math.min(h * 0.13, w * 0.85 / Math.max(10, sc.text.length)), WHITE, "center");
      if (sc.bar !== undefined) { p.rect(w * 0.35, h * 0.45, w * 0.45, h * 0.04, INK); p.rect(w * 0.352, h * 0.455, w * 0.446 * sc.bar, h * 0.03, GOLD); }
      if (sc.place !== "class") person(p, w * 0.6, h * 0.95, h * 0.72, me);
    }
    return;
  }
  progress(p, V, w, h);
  if (V.kind === "beat") {
    var r = h * 0.2 * (1 - V.beat * 0.55), bx = V.side ? w * (0.5 + V.side * 0.22) : w * 0.5;
    if (V.side !== 0) for (i = -1; i <= 1; i += 2) p.ring(w * (0.5 + i * 0.22), h * 0.42, h * 0.2, ink, 3); else p.ring(w * 0.5, h * 0.42, h * 0.2, ink, 3);
    p.circle(bx, h * 0.42, r, V.count ? ORANGE : GREEN); if (V.count) p.text(String(V.count), bx, h * 0.46, h * 0.13, INK, "center"); else if (V.side) p.text(V.side < 0 ? "Left" : "Right", bx, h * 0.44, h * 0.06, INK, "center");
    person(p, w * 0.9, h * 0.84, h * 0.5, Object.assign({ step: V.beat < 0.5 ? (V.side || 1) : 0 }, me));
    banner(p, V.intro ? "Get ready" : V.count ? "Get ready: " + V.count : V.word + "!", w, h, V.count ? ORANGE : GREEN);
  } else if (V.kind === "aim") {
    var cx = w * 0.5, cy = h * 0.42, tx = cx + (V.target - V.pos) * w * 0.4; for (i = 5; i > 0; i--) p.circle(tx, cy, h * 0.045 * i, i % 2 ? RED : WHITE);
    var on = Math.abs(V.target - V.pos) < 0.05, col = on ? GREEN : ink; p.ring(cx, cy, h * 0.12, col, 4); p.line(cx - h * 0.17, cy, cx + h * 0.17, cy, col, 3); p.line(cx, cy - h * 0.17, cx, cy + h * 0.17, col, 3);
    banner(p, on ? "On target. Fire: Space" : V.target > V.pos ? "Aim right" : "Aim left", w, h, on ? GREEN : ORANGE); if (V.last) p.text(V.last, w * 0.5, h * 0.8, h * 0.055, ink, "center");
  } else if (V.kind === "nav") {
    var R = h * 0.27, ox = w * 0.5, oy = h * 0.43; p.circle(ox, oy, R * 1.12, INK); p.circle(ox, oy, R, [0.95, 0.94, 0.86]);
    ["N", "E", "S", "W"].forEach(function (n, k) { var a = k * Math.PI / 2; p.text(n, ox + Math.sin(a) * R * 0.78, oy - Math.cos(a) * R * 0.78 + h * 0.025, h * 0.075, k ? INK : RED, "center"); });
    var q = V.h * Math.PI / 180, dx = Math.sin(q), dy = -Math.cos(q); p.poly([[ox + dx * R * 0.62, oy + dy * R * 0.62], [ox - dy * R * 0.12, oy + dx * R * 0.12], [ox + dy * R * 0.12, oy - dx * R * 0.12]], RED); p.poly([[ox - dx * R * 0.4, oy - dy * R * 0.4], [ox - dy * R * 0.12, oy + dx * R * 0.12], [ox + dy * R * 0.12, oy - dx * R * 0.12]], INK);
    p.text(V.h + " degrees", w * 0.14, h * 0.42, h * 0.065, ink, "center"); p.text(V.walked + " meters walked", w * 0.84, h * 0.42, h * 0.05, ink, "center"); banner(p, V.cue, w, h);
  } else {
    person(p, w * 0.82, h * 0.84, h * 0.6, me); if (V.kind === "react") person(p, w * 0.16, h * 0.84, h * 0.66, WHO.sergeant);
    banner(p, V.cue || "Get ready", w, h); if (V.last) p.text(V.last, w * 0.49, h * 0.5, Math.min(h * 0.07, w * 0.9 / Math.max(10, V.last.length)), ink, "center");
  }
}
function canvasPen(ctx) {
  var css = function (c) { return "rgb(" + Math.round(c[0] * 255) + "," + Math.round(c[1] * 255) + "," + Math.round(c[2] * 255) + ")"; };
  return {
    rect: function (x, y, w, h, c) { ctx.fillStyle = css(c); ctx.fillRect(x, y, w, h); },
    circle: function (x, y, r, c) { ctx.fillStyle = css(c); ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); ctx.fill(); },
    ring: function (x, y, r, c, w) { ctx.strokeStyle = css(c); ctx.lineWidth = w || 2; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); ctx.stroke(); },
    line: function (x1, y1, x2, y2, c, w) { ctx.strokeStyle = css(c); ctx.lineWidth = w || 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); },
    poly: function (pts, c) { ctx.fillStyle = css(c); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); },
    text: function (s, x, y, size, c, align) { ctx.fillStyle = css(c); ctx.font = "bold " + Math.max(8, size) + "px sans-serif"; ctx.textAlign = align === "center" ? "center" : "left"; ctx.fillText(s, x, y); }
  };
}
return { scene: scene, canvasPen: canvasPen };
})();
if (typeof module !== "undefined") module.exports = MSDR;
