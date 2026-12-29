// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School for Windows and Android (and a web browser, with the browser's voices).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The game, the sounds and the pictures are the same files the Linux app uses. This file only
// draws the pages that game.js describes, plays the sounds, and speaks.
"use strict";
const $ = id => document.getElementById(id);
const KEY = "military-school";

// ---- The host: Windows (Electron) or Android give us the AI voices -------------------------------------------
const host = (() => {
  if (window.AppHost) return window.AppHost;
  const n = window.AppNative;
  if (n && n.request) {
    const waiting = {}; let next = 1; const listeners = [];
    window.appReply = (id, ok, data) => { const w = waiting[id]; if (!w) return; delete waiting[id]; let v = data; try { v = JSON.parse(data); } catch (e) { /* text */ } ok ? w.res(v) : w.rej(new Error(String(v))); };
    window.appEvent = data => { let v; try { v = JSON.parse(data); } catch (e) { return; } listeners.forEach(f => f(v)); };
    return { platform: "android", call: (m, a) => new Promise((res, rej) => { const id = next++; waiting[id] = { res, rej }; n.request(id, m, JSON.stringify(a || {})); }), on: f => listeners.push(f), screenReader: () => !!(n.isScreenReaderOn && n.isScreenReaderOn()) };
  }
  return { platform: "web", screenReader: () => false, on: () => {}, call: () => Promise.reject(new Error("not here")) };
})();
const WINDOWS = host.platform === "windows", ANDROID = host.platform === "android", TEST = !!host.test;
let stored = null, firstRun = true;
try { stored = JSON.parse(localStorage.getItem(KEY)); firstRun = !stored; } catch (e) { stored = null; }
const plat = { name: host.platform, voiceChoice: true, piper: WINDOWS, canQuit: WINDOWS, phoneVoices: [] };
const G = MS.newGame(stored, plat), S = G.S;
if (firstRun) S.speech = !host.screenReader();
if (TEST) { S.sounds = false; S.ambience = false; S.speech = false; S.music = false; }
function persist() { G.dirty = false; try { localStorage.setItem(KEY, JSON.stringify(G.store)); } catch (e) { /* full */ } }
host.on(e => { if (e && e.type === "voice") status(e.text); });

// ---- Sound: every effect is made by sounds.js, uncompressed --------------------------------------------------------------
let ac = null; const sbuf = {}; let amb = null, musicSrc = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: MSS.RATE }); } catch (e) { try { ac = new AudioContext(); } catch (e2) { ac = null; } } } if (ac && ac.state === "suspended") ac.resume(); return ac; }
function toBuffer(b) { const a = audio(); if (!a) return null; const x = a.createBuffer(2, b.l.length, MSS.RATE); x.copyToChannel(b.l, 0); x.copyToChannel(b.r, 1); return x; }
function getBuf(name) { if (!sbuf[name]) sbuf[name] = toBuffer(MSS.make(name)); return sbuf[name]; }
function playBuf(buffer, vol, pan, loop) {
  const a = audio(); if (!a || !buffer) return null;
  const src = a.createBufferSource(); src.buffer = buffer; src.loop = !!loop; const g = a.createGain(); g.gain.value = vol;
  let node = src.connect(g);
  if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node = node.connect(p); }
  node.connect(a.destination); src.start(); src.gainNode = g; return src;
}
function play(name, pan, vol, force) { if ((!S.sounds && !force) || TEST) return; playBuf(getBuf(name), (vol === undefined ? 1 : vol) * S.volume / 100, pan); }
function music(name, force) { if ((!S.music && !force) || TEST || !name) return; if (musicSrc) { try { musicSrc.stop(); } catch (e) { /* done */ } } musicSrc = playBuf(getBuf(name), 0.8 * S.volume / 100, 0); }
function ambience(name, level) {
  if (TEST) return; const a = audio(); if (!a) return;
  const target = S.ambience && name ? (level === undefined ? 1 : level) * S.ambVolume / 40 : 0;
  if (amb && (amb.name !== name || target === 0)) { const old = amb; old.src.gainNode.gain.setTargetAtTime(0, a.currentTime, 0.3); setTimeout(() => { try { old.src.stop(); } catch (e) { /* done */ } }, 1500); amb = null; }
  if (!name || target === 0) return;
  if (!amb) { amb = { name, src: playBuf(getBuf(name), 0, 0, true) }; if (!amb.src) { amb = null; return; } }
  amb.src.gainNode.gain.setTargetAtTime(target, a.currentTime, 0.4);
}
const tones = {};
function windTone(pos) { if (!S.sounds || TEST) return; const k = Math.round(pos * 12); if (!tones[k]) tones[k] = toBuffer(MSS.windTone(k / 12)); playBuf(tones[k], S.volume / 100, 0); }
function applyLooks() { document.body.classList.toggle("contrast", !!S.contrast); document.body.classList.toggle("big", !!S.large); }
// Make the rest of the sounds a little at a time, so none has to wait later.
function warm() { const names = MSS.SOUND_NAMES.filter(n => !sbuf[n]); if (!names.length || !S.sounds || TEST) return; getBuf(names[0]); setTimeout(warm, 40); }

// ---- Speaking: the app's own voice for menus, and the characters' voices --------------------------------------------------
let alt = false;
// quiet: a voice is saying these words already, so the screen reader is not asked to say them too.
function status(text, quiet) { alt = !alt; $("status").setAttribute("aria-live", quiet ? "off" : "polite"); $("status").textContent = text + (alt ? "" : " "); }
function say(text, urgent, force) {
  if (!text) return; status(text);
  if (!S.speech && !force) return;
  if (ANDROID && window.AppNative.speak) window.AppNative.speak(text, S.rate, !!urgent);
  else if (window.speechSynthesis && !TEST) { if (urgent) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = S.rate; u.lang = "en-US"; speechSynthesis.speak(u); }
}
function hush() { if (ANDROID && window.AppNative.stop) window.AppNative.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); }
let alt2 = false;
const booth = (() => {
  const queue = []; let playing = false, token = 0, cur = null, curItem = null; const cache = new Map();
  const role = id => MS.ROLES.find(r => r.id === id) || MS.ROLES[0];
  const kind = () => S.voiceKind === "reader" ? "reader" : S.voiceKind === "piper" && WINDOWS ? "piper" : "system";
  const usePiper = () => kind() === "piper";
  // How long a line may take, at most. Nothing waits longer, so a voice that never says it finished cannot stop the game.
  const limit = (text, rate) => (2 + String(text).split(/\s+/).length * 0.5 / (rate || 1)) * 1000 + 4000;
  const wait = (p, ms) => new Promise(res => { let fin = false; const id = setTimeout(() => { if (!fin) { fin = true; res("late"); } }, ms); p.then(v => { if (!fin) { fin = true; clearTimeout(id); res(v); } }, () => { if (!fin) { fin = true; clearTimeout(id); res("failed"); } }); });
  // Your screen reader says it: the words go into a live region that NVDA, JAWS, Narrator and TalkBack read at once.
  function reader(text, who) {
    return new Promise(res => {
      const box = $("announce"); alt2 = !alt2; box.textContent = text + (alt2 ? "" : " ");
      setTimeout(res, TEST ? 15 : 600 + String(text).split(/\s+/).length * 60000 / (175 * 1.3 * S.voiceRate * role(who).rate));
    });
  }
  function synth(text, who) {
    const key = S.voices[who] + "|" + S.voiceRate + "|" + text;
    if (cache.has(key)) return cache.get(key);
    const p = host.call("synth", { text, voice: S.voices[who], rate: S.voiceRate * role(who).rate }).then(r => { const bytes = Uint8Array.from(atob(r.wav), c => c.charCodeAt(0)); return audio().decodeAudioData(bytes.buffer); });
    p.catch(() => cache.delete(key));
    cache.set(key, p); if (cache.size > 80) cache.delete(cache.keys().next().value);
    return p;
  }
  function system(text, who) {
    return new Promise(res => {
      if (TEST) { setTimeout(res, 15); return; }
      const r = role(who);
      if (ANDROID) { host.call("say", { text, rate: S.voiceRate * r.rate, pitch: r.pitch, voice: S.phoneVoices[who] || "" }).then(res, res); return; }
      if (!window.speechSynthesis) { setTimeout(res, 300); return; }
      const u = new SpeechSynthesisUtterance(text); u.rate = S.voiceRate * r.rate; u.pitch = r.pitch; u.lang = "en-US"; u.onend = res; u.onerror = res; speechSynthesis.speak(u);
    });
  }
  async function pump() {
    if (playing) return; playing = true; const my = token;
    while (queue.length && my === token) {
      const item = queue.shift(), lim = item.sound ? 0 : limit(item.text, S.voiceRate * role(item.who).rate); curItem = item;
      if (item.sound) { await wait(new Promise(res => { const b = S.sounds && !TEST ? getBuf(item.sound) : null; cur = b ? playBuf(b, S.volume / 100, 0) : null; if (!cur) return res(); cur.onended = res; }), 25000); if (cur) { try { cur.stop(); } catch (e) { /* done */ } cur = null; } continue; }
      if (kind() !== "reader") status(item.text, true);
      try {
        if (usePiper() && !TEST) {
          if (queue[0] && queue[0].text) synth(queue[0].text, queue[0].who).catch(() => {});
          const b = await wait(synth(item.text, item.who), 6000); if (my !== token) break;
          if (b && b !== "late" && b !== "failed") await wait(new Promise(res => { cur = playBuf(b, Math.min(1.2, S.volume / 75), 0); if (!cur) return res(); cur.onended = res; }), lim);
          else await wait(system(item.text, item.who), lim);
        } else if (kind() === "reader") await wait(reader(item.text, item.who), lim);
        else await wait(system(item.text, item.who), lim);
      } catch (e) { console.log("voice: " + e); }
      if (cur) { try { cur.stop(); } catch (e) { /* done */ } cur = null; }
    }
    cur = null; playing = false;
  }
  return {
    // A sound in the line: it waits for the words before it (Morse code, alarms, bugle calls).
    after(name) { if (!S.voicesOn) { play(name, 0, 1); return; } queue.push({ sound: name }); pump(); },
    add(text, who, urgent) {
      if (!S.voicesOn) { status(text); return; }
      if (urgent) { for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].urgent) queue.splice(i, 1); if (cur && curItem && !curItem.urgent) { try { cur.stop(); } catch (e) { /* done */ } } queue.push({ text, who, urgent: true }); }
      else { if (queue.length >= 14) queue.splice(queue.findIndex(q => !q.urgent), 1); queue.push({ text, who }); }
      pump();
    },
    busy: () => playing || queue.length > 0,
    stop() { token++; queue.length = 0; if (cur) { try { cur.stop(); } catch (e) { /* done */ } } cur = null; playing = false; if (ANDROID) host.call("hush", {}).catch(() => {}); else if (window.speechSynthesis) speechSynthesis.cancel(); }
  };
})();

// ---- Events from the game --------------------------------------------------------------------------------------------------
function run(evs) {
  for (const e of evs || []) {
    if (e.hush) { booth.stop(); hush(); }
    if (e.sound) play(e.sound, e.pan, e.vol, e.force);
    if (e.tone !== undefined) windTone(e.tone);
    if (e.amb !== undefined) ambience(e.amb, e.level);
    if (e.after) booth.after(e.after);
    if (e.status) status(e.status);
    if (e.music) music(e.music, e.force);
    if (e.say) { if (e.who === "help") say(e.say, e.urgent, e.force); else booth.add(e.say, e.who, e.urgent); }
    if (e.quit) { persist(); host.call("quit", {}).catch(() => {}); }
  }
  if (G.dirty) persist();
  applyLooks();
  if (G.pv !== shownPv) render(); else if (canvas) draw();
}
function act(a, value) { audio(); run(MS.act(G, a, value, values())); }
function values() { const v = {}; document.querySelectorAll("[data-entry]").forEach(e => { v[e.dataset.entry] = e.value; }); return v; }

// ---- Drawing the page ---------------------------------------------------------------------------------------------------------
let shownPv = 0, shownId = "", canvas = null, timer = 0, lastT = 0, drawn = 0;
function el(tag, props, kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { if (k === "text") e.textContent = props[k]; else if (k === "cls") e.className = props[k]; else if (k === "on") e.addEventListener("click", props[k]); else if (props[k] !== null && props[k] !== undefined) e.setAttribute(k, props[k]); }
  for (const c of kids || []) if (c) e.appendChild(c);
  return e;
}
function render() {
  const v = MS.view(G), m = $("main"), same = v.id === shownId;
  const focusedIndex = same && document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.i : undefined;
  shownPv = G.pv; shownId = v.id; m.textContent = "";
  const h = el("h1", { text: v.title, tabindex: "-1" }); m.appendChild(h);
  document.title = v.title + " - " + MS.NAME;
  canvas = null;
  if (v.scene && S.pictures) { canvas = el("canvas", { width: "900", height: v.live ? "480" : "240", "aria-hidden": "true" }); m.appendChild(canvas); }
  (v.lines || []).forEach(t => m.appendChild(el("p", { text: t })));
  const box = el("div", { cls: v.live ? "row" : "items" }); m.appendChild(box);
  let focus = null;
  v.items.forEach((it, i) => {
    let node = null, target = null;
    if (it.t === "button") { node = target = el("button", { type: "button", cls: it.main ? "main" : "", "aria-keyshortcuts": it.key ? (it.key.length === 1 ? it.key.toUpperCase() : it.key) : null, "aria-description": it.desc || null, on: () => { play("click", 0, 0.5); act(it.act); } }); node.appendChild(el("span", { text: it.label })); if (it.main && !focus) focus = node; }
    else if (it.t === "text") node = target = el("p", { text: it.text, tabindex: "0" });
    else if (it.t === "check") { const id = "c" + i, c = el("input", { type: "checkbox", id }); c.checked = !!it.value; c.addEventListener("change", () => act(it.act, c.checked)); target = c; node = el("div", { cls: "check" }, [c, el("label", { for: id, text: it.label })]); }
    else if (it.t === "choose") { const id = "s" + i, s = el("select", { id }); it.options.forEach(o => { const op = el("option", { value: String(o[0]), text: o[1] }); if (String(o[0]) === String(it.value)) op.selected = true; s.appendChild(op); }); s.addEventListener("change", () => act(it.act, s.value)); target = s; node = el("div", { cls: "entry" }, [el("label", { for: id, text: it.label }), s]); }
    else if (it.t === "entry") { const id = "e" + i, inp = el("input", { id, type: it.secret ? "password" : "text", autocomplete: "off", maxlength: "30", "data-entry": it.id }); inp.addEventListener("keydown", ev => { if (ev.key === "Enter" && it.submit) { ev.preventDefault(); act(it.submit); } }); target = inp; node = el("div", { cls: "entry" }, [el("label", { for: id, text: it.label }), inp]); if (!focus) focus = inp; }
    if (target) target.dataset.i = String(i);
    if (node) box.appendChild(node);
  });
  if (focusedIndex !== undefined) { const f = m.querySelector('[data-i="' + focusedIndex + '"]'); if (f) focus = f; }
  if (!focus) focus = m.querySelector("button") || h;
  focus.focus();
  if (canvas) { drawn = 0; draw(); }   // a new page is always drawn, however soon after the last one
  if (v.live && !timer) { lastT = performance.now(); timer = setInterval(tick, 20); if (ANDROID && window.AppNative.keepAwake) window.AppNative.keepAwake(true); }
  if (!v.live && timer) { clearInterval(timer); timer = 0; if (ANDROID && window.AppNative.keepAwake) window.AppNative.keepAwake(false); }
}
function draw() { if (!canvas || performance.now() - drawn < 30) return; drawn = performance.now(); const sc = MS.view(G).scene; if (sc) MSDR.scene(MSDR.canvasPen(canvas.getContext("2d")), sc, canvas.width, canvas.height, S.contrast); }
// An error must never stop the game: it goes to the log, and the game goes on.
function tick() { const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now; try { run(MS.tick(G, dt, booth.busy())); } catch (e) { console.log("game tick: " + (e && e.stack || e)); } }

// ---- Keys -----------------------------------------------------------------------------------------------------------------------
const NAMES = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", " ": "space", Escape: "escape", F1: "f1", F2: "f2", F3: "f3", F4: "f4" };
document.addEventListener("keydown", ev => {
  const live = !!G.live, k = NAMES[ev.key] || (ev.key.length === 1 ? ev.key.toLowerCase() : ev.key === "Enter" && live ? "space" : null);
  if (!k || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  const inField = /^(SELECT|INPUT)$/.test(document.activeElement && document.activeElement.tagName);
  if (inField && !/^(escape|f\d)$/.test(k)) return;
  if (!live && k === "space") return;   // Space presses the focused button
  if (live && ev.repeat) { ev.preventDefault(); return; }
  audio();
  const evs = MS.key(G, k);
  if (evs) { ev.preventDefault(); run(evs); }
});
window.appBack = () => { const v = MS.view(G); if (v.back) { run(MS.act(G, v.back)); return true; } return false; };
window.appPause = () => { if (G.live) run(MS.key(G, "escape")); };

// A self-test for the test build: sign up, one course, a live drill, an emergency and a graduation, through the buttons.
window.appSelfTest = async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const must = (ok, what) => { if (!ok) throw new Error(what); };
  const shot = async n => { await wait(250); await host.call("shot", { name: n }).catch(() => {}); };
  const click = re => { const b = [...document.querySelectorAll("main button")].find(x => re.test(x.textContent)); must(b, "button " + re + " on " + shownId); b.click(); };
  await shot("t0-signin");
  click(/^N\. Sign up as a new cadet/); document.querySelector('[data-entry="name"]').value = "Test Cadet"; const g = document.querySelector("select"); g.value = "male"; g.dispatchEvent(new Event("change"));
  click(/^Report for duty/); must(G.P && G.P.name === "Test Cadet" && G.P.gender === "male", "cadet made"); await shot("t1-home");
  click(/^N\. Next: Honor/); click(/^1\. Learn/); await shot("t2-lesson");
  for (let i = 0; i < 12 && /^lesson/.test(shownId); i++) click(/^N\. /);
  const quiz = async name => { let n = 0; while (/^quiz/.test(shownId) && n++ < 60) { if (n === 1) await shot(name); const q = G.P.session; click(new RegExp("^" + (q.items[q.i].r + 1) + "\\. ")); } };
  click(/^2\. Drill/); await quiz("t3-order"); click(/^N\. On to the quiz/); await quiz("t4-quiz"); must(G.P.c.values.quiz === 1, "quiz passed");
  act("drill:drill"); must(G.live, "a live drill"); await shot("t5-live");
  for (let i = 0; i < 4000 && G.live; i++) { const L = G.live; if (L.phase !== "intro" && !L.wait && L.cueT > 0.05) document.dispatchEvent(new KeyboardEvent("keydown", { key: { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", space: " " }[L.q[L.i][0]] })); await wait(20); }
  must(G.P.c.drill.drill === 1, "every command right: " + G.P.c.drill.drill); await shot("t6-result");
  act("em:tornado"); await shot("t7-tornado"); click(/^P\. Practice/); await quiz("t8-sim"); must(G.P.em.tornado === 1, "tornado practiced");
  for (const c of MSC.ALL) if (c.stage === "school") G.P.c[c.id] = { step: 0, read: true, drill: 1, quiz: 1 };
  for (const y of ["y1", "y2", "y3", "y4"]) { act("exam:part:" + y); await quiz("t9-exam"); }
  act("exam:stage:school"); await quiz("t9-exam"); must(shownId === "ceremony" && G.P.grad.school, "graduated"); await shot("t10-graduation");
  for (const a of ["home", "emergency", "yard", "room", "store", "record", "ribbons", "help", "settings", "home"]) act(a);
  must(localStorage.getItem(KEY), "saved");
  return "OK " + MS.rank(G.P) + ", " + G.P.total + " merits";
};

applyLooks();
run(MS.start(G));
setTimeout(warm, 1500);
if (ANDROID) host.call("voices", {}).then(v => { plat.phoneVoices = (v || []).map(x => [x.name, x.label || x.name]); }).catch(() => {});
