// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Plays the whole game without a window: every course, drill, exam, emergency and graduation.
// Run: node tests/test_game.js
"use strict";
const path = require("path"), fs = require("fs"), vm = require("vm"), assert = require("assert");
const www = path.join(__dirname, "..", "www");
const NS = vm.runInThisContext(["emergencies.js", "school.js", "drills.js", "sounds.js", "game.js", "draw.js"].map(f => fs.readFileSync(path.join(www, f), "utf8").replace(/if \(typeof module[^\n]*/g, "")).join("\n;\n") + "\n;({ MSE, MSC, MSD, MSS, MS, MSDR })");
const { MSE, MSC, MSD, MSS, MS, MSDR } = NS;
let checks = 0; const ok = (x, m) => { checks++; assert.ok(x, m); };
const pen = {}; for (const k of ["rect", "circle", "ring", "line", "poly", "text"]) pen[k] = (...a) => { for (const v of a) if (typeof v === "number") assert.ok(Number.isFinite(v), k + " got " + v); };
const roles = new Set(MSD.ROLES.map(r => r.id).concat("help"));

// ---- The words: every course and emergency is whole, and no answer is right twice
const text = s => { ok(typeof s === "string" && s.trim() === s && s.length, "text: " + s); ok(!/undefined|NaN|[^\x20-\x7e]/.test(s), "odd character in: " + s); };
for (const c of MSC.ALL) {
  ok(roles.has(c.who), c.id); ok(c.learn.length >= 5 && c.quiz.length >= 5, c.id + " is long enough");
  c.learn.flat().forEach(text);
  for (const q of c.quiz) { q.slice(0, 4).forEach(text); ok(new Set(q.slice(1, 4)).size === 3, c.id + ": answers differ: " + q[0]); }
  const d = c.drill; if (d.set) ok(MSD.REACT[d.set] || MSD.SIGNAL[d.set], d.set); if (d.sound) ok(MSS.SOUND_NAMES.includes(d.sound), d.sound);
}
for (const e of MSE.LIST) { [e.name, e.sign, ...e.steps, ...e.never].forEach(text); ok(e.steps.length >= 4 && e.steps.length <= 8 && e.never.length === 3, e.id); ok(new Set(e.steps.concat(e.never)).size === e.steps.length + 3, e.id); }
ok(new Set(MSE.LIST.map(e => e.id)).size === MSE.LIST.length, "ids differ");
for (const s of Object.values(MSD.REACT)) for (const c of s.cues) { ok(s.keys[c[0]], "key"); if (c[2]) ok(MSS.SOUND_NAMES.includes(c[2]), c[2]); }
for (const s of Object.values(MSD.SIGNAL)) if (s.sound) for (const r of s.rows) ok(MSS.SOUND_NAMES.includes(r[1]), r[1]);

// ---- The player
let G, spoken = 0;
function take(evs) {
  ok(Array.isArray(evs), "events");
  for (const e of evs) {
    if (e.say !== undefined) { spoken++; ok(e.say && !/undefined|NaN|\bnull\b|\[object/.test(e.say), "said: " + e.say); ok(roles.has(e.who), "who: " + e.who); ok(!/[.!?:] ?\./.test(e.say), "two stops: " + e.say); }
    for (const k of ["sound", "after", "music", "amb"]) if (e[k]) ok(MSS.SOUND_NAMES.includes(e[k]), k + " " + e[k]);
  }
  const v = MS.view(G);
  ok(v.title && !/undefined|NaN/.test(v.title), "title " + v.title); ok(v.id !== "none", "a real page"); ok(v.items.some(i => i.t === "button"), "a button on " + v.id);
  const keys = v.items.filter(i => i.key).map(i => i.key); ok(new Set(keys).size === keys.length, "one key twice on " + v.id + ": " + keys);
  ok(v.items.filter(i => i.main).length <= 1, "one main button on " + v.id);
  for (const i of v.items) { const t = i.label || i.text; ok(t && !/undefined|NaN|\[object/.test(t), v.id + ": " + t); }
  for (const l of v.lines) ok(l && !/undefined|NaN/.test(l), v.id + ": " + l);
  if (v.scene) { MSDR.scene(pen, v.scene, 900, 480, false); MSDR.scene(pen, v.scene, 900, 240, true); }
  return evs;
}
const act = (a, v, vals) => take(MS.act(G, a, v, vals)), key = k => { const e = MS.key(G, k); if (e) take(e); return e; };
const quiz = (right = 1) => { let n = 0; while (G.page.id === "quiz") { ok(n++ < 80, "quiz ends"); const q = G.P.session, it = q.items[q.i]; ok(it.o.length >= (q.kind === "drill" ? 2 : 3) && new Set(it.o).size === it.o.length, "answers: " + JSON.stringify(it)); const good = Math.random() < right; key(String((good ? it.r : (it.r + 1) % it.o.length) + 1)); } };
function live(skill = 1) {
  let guard = 0, seen = -1;
  while (G.live) {
    ok(guard++ < 60000, "drill ends: " + (G.live && G.live.d.name)); const L = G.live, good = Math.random() < skill;
    take(MS.tick(G, 0.02, false)); if (!G.live || G.live !== L || L.phase === "intro") { if (G.live === L && L.kind === "nav") key("s"); if (!(L.kind === "nav" && G.live === L)) continue; }
    if (L.kind === "beat") { if (L.noRush) key(L.d.alt ? (L.done % 2 ? "right" : "left") : "space"); else { const b = Math.round((L.bt - 0.04) / L.iv); if (b >= 4 && b > seen && Math.abs(L.bt - 0.04 - b * L.iv) < 0.03) { seen = b; if (good) key(L.d.alt ? ((b - 4) % 2 ? "right" : "left") : "space"); } } }
    else if (L.kind === "react") { if (!L.wait && L.cueT > 0.1) key(good ? L.q[L.i][0] : Object.keys(L.set.keys).find(k => k !== L.q[L.i][0])); }
    else if (L.kind === "aim") { const o = L.target - L.pos; key(Math.abs(o) < 0.05 ? "space" : o < 0 ? "left" : "right"); }
    else if (L.kind === "nav") { const leg = L.d.legs[L.i]; key(L.h !== leg.b ? "right" : L.walked < leg.d ? "up" : "space"); }
    else if (L.kind === "memory" && L.phase === "go") key(good ? L.moves[L.k] : { up: "down", down: "up", left: "right", right: "left" }[L.moves[L.k]]);
  }
}
const drill = s => { live(s); quiz(s); };
function fresh(gender, level) {
  G = MS.newGame(null, { name: "linux", canQuit: true, piper: true, today: () => "2026-12-28" }); take(MS.start(G)); G.S.level = level || "easy";
  act("newplayer"); act("create", null, { name: "" }); ok(!G.P, "a name is needed"); act("gender", gender); act("create", null, { name: "Alex", pin: "" }); ok(G.P.gender === gender, "gender kept");
}

// ---- The whole story, for every gender and level, following only the Next button
for (const [gender, level] of [["female", "easy"], ["male", "normal"], ["nonbinary", "hard"], ["none", "easy"]]) {
  fresh(gender, level); let steps = 0;
  act("stage:training"); ok(G.page.id === "home", "training is locked"); act("course:w1"); ok(G.page.id === "home", "boot camp is locked"); act("exam:stage:school"); ok(G.page.id === "home", "the final is locked");
  while (!G.P.grad.boot) {
    ok(steps++ < 400, "the story ends"); const n = MS.nextStep(G); act("home"); key("n");
    if (n.act.startsWith("course:")) {
      const id = n.act.slice(7); ok(G.page.id === "course", "course open: " + id);
      key("1"); while (G.page.id === "lesson") { key("r"); key("n"); } ok(G.P.c[id].read, "read " + id);
      key("2"); if (G.page.id === "forge") { let f = 0; while (G.page.id === "forge") { ok(f++ < 9, "the Forge ends"); key("n"); drill(1); } } else drill(1);
      ok(G.page.id === "result", "result of " + id + ": " + G.page.id); ok(G.P.c[id].drill > 0.9, id + " drill can be done well on " + level + ": " + G.P.c[id].drill);
      act("quiz:" + id); quiz(1); ok(MS.coursePassed(G.P, id), "passed " + id);
    } else { ok(G.page.id === "quiz", "exam: " + n.act); quiz(1); }
    if (G.page.id === "ceremony") { key("t"); key("n"); ok(G.page.id === "result", "diploma"); }
  }
  ok(Object.keys(G.P.grad).length === 3, "three graduations"); ok(MS.rank(G.P) !== "Recruit", "a soldier"); act("orders"); quiz(1); ok(G.P.orders.streak === 1, "orders done"); for (const r of ["forge", "boot", "diploma", "field", "cpr", "expert", "navigator", "memory", "drillstar", "guard", "morse"]) ok(G.P.ribbons[r], "ribbon " + r);
}
// ---- Every emergency, every drill, every page, badly and well
fresh("female", "easy"); ok(MSD.RIBBONS.length > 20, "ribbons");
for (const e of MSE.LIST) { act("em:" + e.id); key("p"); quiz(1); ok(G.P.em[e.id] === 1, e.id); }
for (const r of ["ready1", "ready2", "ready3"]) ok(G.P.ribbons[r], r);
for (const c of MSE.CATS) { act("ecat:" + c.id); act("exam:ecat:" + c.id); quiz(1); }
act("exam:etest:all"); ok(G.P.session.items.length === 30, "30 questions"); quiz(1); ok(G.P.ribbons.emexam, "emergency certificate");
for (let i = 0; i < MS.YARD.length; i++) for (const s of [0.4, 1]) { act("yarddrill:" + i); drill(s); ok(G.page.id === "result", MS.YARD[i].name); if (MS.view(G).items.some(x => x.act === "review")) { act("review"); key("escape"); } }
G.S.noRush = true; for (const i of MS.YARD.keys()) { act("yarddrill:" + i); drill(1); ok(G.page.id === "result", "no rush: " + MS.YARD[i].name); } G.S.noRush = false;
act("alarms"); quiz(1); ok(G.P.ribbons.alarm, "good ears");
// Finding, leaving and coming back
act("find", null, { find: "snake" }); act("emergency"); act("find", null, { find: "Snake" }); ok(G.page.found[0] === "snake", "found it"); act("find", null, { find: "zzzz" }); ok(G.page.found.length === 0, "not found");
for (const w of ["choking", "tornado", "fire", "heart", "nuclear", "bee", "lost", "986"]) act("find", null, { find: w });
fresh("male", "easy"); for (const c of MSC.BY.values && MSC.PARTS[0].list) G.P.c[c.id] = { step: 0, read: true, drill: 1, quiz: 1 };
act("exam:part:y1"); key("1"); key("2"); key("escape"); ok(G.page.id === "part", "left the exam"); ok(G.P.session.i === 2, "place kept");
act("em:cpr"); act("sim:cpr"); quiz(1);
const saved = JSON.parse(JSON.stringify(G.store)); G = MS.newGame(saved, { name: "web" }); take(MS.start(G)); ok(G.P && G.P.name === "Alex", "signed in again");
ok(/question 3 of 20/.test(MS.nextStep(G).label), "exam waits: " + MS.nextStep(G).label); key("n"); ok(G.P.session.i === 2 && G.page.id === "quiz", "back in the exam"); quiz(0); ok(!(G.P.exams["part:y1"] >= 0.7), "a failed exam"); ok(!G.P.parked && !G.P.session, "exam closed"); act("part:y2"); ok(G.page.id !== "part", "second year still locked");
// Hints, the store, PIN, two players, settings
act("quiz:values"); key("h"); ok(G.P.hints === 2 && MS.view(G).items.filter(i => /^answer/.test(i.act)).length === 2, "hint"); key("h"); ok(G.P.hints === 2, "one hint each"); key("l"); ok(!G.P.session, "left the quiz");
G.P.merits = 1000; act("store"); for (const s of MSD.STORE) act("buy:" + s[0]); ok(G.P.hints === 5 && G.P.merits === 1000 - MSD.STORE.reduce((a, s) => a + s[2], 0), "bought"); act("buy:dog"); act("room"); for (const s of MSD.STORE) act("touch:" + s[0]); act("riley"); act("taps");
act("signout"); ok(!G.P, "signed out"); act("newplayer"); act("create", null, { name: "alex" }); ok(!G.P, "no two with one name"); act("create", null, { name: "Sam", pin: "1234" }); const sam = G.P.id; ok(!JSON.stringify(G.store).includes("1234"), "the PIN is not saved in plain words"); act("signout");
act("signin:" + sam); act("pinok", null, { pin: "9" }); ok(!G.P, "wrong PIN"); act("pinok", null, { pin: "1234" }); ok(G.P && G.P.name === "Sam", "right PIN"); act("signout"); act("removeplayers"); act("askremove:" + sam); act("doremove", null, { pin: "1" }); ok(G.store.players[sam], "not without the PIN"); act("doremove", null, { pin: "1234" }); ok(!G.store.players[sam], "removed");
act("signin:" + Object.keys(G.store.players)[0]);
for (const pl of [{ name: "android", phoneVoices: [["v", "V"]] }, { name: "linux", piper: true, speakMenusOption: true }, { name: "linux", piperMissing: true }]) { G.plat = pl; act("settings"); for (const it of MS.view(G).items) { if (it.t === "check") { act(it.act, !it.value); act(it.act, it.value); } if (it.t === "choose") { ok(it.options.some(o => String(o[0]) === String(it.value)), it.label); act(it.act, it.options[0][0]); } } }
for (const k of ["f1", "f2", "f2", "f3", "f3", "f4", "f4"]) key(k);
act("mygender", "nonbinary"); ok(G.P.gender === "nonbinary", "gender changed");
G.S.open = true; act("course:w9"); ok(G.page.id === "course", "open mode"); act("exam:stage:boot"); quiz(1); ok(!G.P.grad.boot, "open mode does not skip graduation"); G.S.voicesOn = false; act("quiz:maps"); ok(MS.view(G).items[0].desc, "question on the first button when voices are off"); act("leave");
for (const a of ["record", "ribbons", "help", "yard", "save"]) act(a);
G = MS.newGame({ players: { x: { name: "Old" } }, settings: { level: 5 } }, {}); take(MS.start(G)); act("signin:x"); ok(G.P.hints === 3, "an old or broken save is mended");
console.log("OK: " + checks + " checks, " + spoken + " lines, " + MSC.ALL.length + " courses, " + MSC.ALL.reduce((n, c) => n + c.quiz.length, 0) + " course questions, " + MSE.LIST.length + " emergencies, " + MS.YARD.length + " drills");
