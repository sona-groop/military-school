// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School: the heart of the game. Signing in, saving, the courses, quizzes and exams, the
// drills, the Emergency Center, ribbons and graduations. The Linux, Windows and Android apps all
// use this same file, and draw its pages the same way: every page is a list of items (see view()).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
//
// The apps call:
//   MS.newGame(store, platform)  -> G         store is the saved JSON (or null)
//   MS.start(G)                  -> events
//   MS.view(G)                   -> the page: { id, title, lines, items, back, live, scene }
//   MS.act(G, act, value, values)-> events    a button, a choice or a check box
//   MS.key(G, key)               -> events or null (a key the page does not use)
//   MS.tick(G, seconds, busy)    -> events    only while view(G).live; busy: voices still talking
// Events: { sound, pan, vol }  { tone }  { say, who, urgent }  { after: sound }  { amb, level }  { music }  { hush }  { quit }
// "after" is a sound that waits for the words before it. G.pv changes whenever the page changes.
"use strict";
var MS = (function () {
var VERSION = "1.0.1", NAME = "Military School", D = MSD, C = MSC, E = MSE;
var PASS = 0.7;
var STAGES = {
  school: { name: "Military School", exam: "The final exam", n: 40, who: "colonel" },
  training: { name: "Military Training", exam: "The field training final", n: 25, who: "sergeant" },
  boot: { name: "Boot Camp", exam: "The boot camp final exam", n: 50, who: "colonel" }
};
var ORDER = ["school", "training", "boot"];

function makeRng(seed) {
  var a = (seed >>> 0) || 1;
  var r = function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.pick = function (l) { return l[Math.floor(r() * l.length)]; };
  r.shuffle = function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; };
  return r;
}
var rng = makeRng((Date.now() & 0x7fffffff) || 7);
function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
function say(t, who, urgent) { return { say: t, who: who || "narrator", urgent: !!urgent }; }
function help(t) { return { say: t, who: "help", urgent: true }; }
function snd(n, pan, vol) { return { sound: n, pan: pan || 0, vol: vol === undefined ? 1 : vol }; }
function dot(s) { return /[.!?:]$/.test(s) ? s : s + "."; }
function low(s) { if (/^(I|[A-Z]{2,}|\S*[a-z][A-Z]\S*)\b/.test(s)) return s; return s.charAt(0).toLowerCase() + s.slice(1); }
function pct(x) { return Math.round(x * 100) + " percent"; }
function count(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }
function pad(n) { return (n < 10 ? "0" : "") + n; }
function dayOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function today(G) { return G.plat.today ? G.plat.today() : dayOf(new Date()); }
function dayBefore(d) { return new Date(Date.parse(d + "T00:00:00Z") - 864e5).toISOString().slice(0, 10); }
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---- Players and settings ---------------------------------------------------------------------------------------
var GENDERS = [["female", "Female"], ["male", "Male"], ["nonbinary", "Non-binary"], ["none", "I'd rather not say"]];
var WORDS = {
  female: { sir: "ma'am", he: "she", his: "her", him: "her" }, male: { sir: "sir", he: "he", his: "his", him: "him" },
  nonbinary: { sir: "cadet", he: "they", his: "their", him: "them" }, none: { sir: "cadet", he: "they", his: "their", him: "them" }
};
var LEVELS = { easy: "Easy: slow drills and lots of time", normal: "Normal", hard: "Hard: fast drills, little time" };
var DEFAULTS = { level: "easy", noRush: false, open: false, speech: true, speakMenus: null, voicesOn: true, voiceKind: "piper", voices: {}, phoneVoices: {}, voiceRate: 1, rate: 1,
  sounds: true, volume: 85, ambience: true, ambVolume: 40, music: true, pictures: true, large: false, contrast: false };
function fillSettings(s) {
  s = s && typeof s === "object" ? s : {};
  for (var k in DEFAULTS) if (!(k in s) || (DEFAULTS[k] !== null && typeof s[k] !== typeof DEFAULTS[k])) s[k] = JSON.parse(JSON.stringify(DEFAULTS[k]));
  if (!LEVELS[s.level]) s.level = "easy";
  if (["piper", "reader", "system"].indexOf(s.voiceKind) < 0) s.voiceKind = "piper";
  D.ROLES.forEach(function (r) { if (!s.voices[r.id]) s.voices[r.id] = r.voice; });
  return s;
}
function newPlayer(name, pin, gender) {
  var id = "p" + Date.now().toString(36) + Math.floor(rng() * 1e6).toString(36);
  return { id: id, name: name, pin: pin ? hash(id + pin) : 0, gender: WORDS[gender] ? gender : "none", merits: 0, total: 0, hints: 3, c: {}, exams: {}, grad: {}, em: {}, drills: {}, ribbons: {}, room: {},
    orders: { last: "", streak: 0, best: 0 }, right: 0, asked: 0, session: null, parked: null, forge: null, made: Date.now(), saved: 0 };
}
function fixPlayer(p) {
  var d = newPlayer(p.name || "Cadet", "", p.gender);
  for (var k in d) if (!(k in p) || (d[k] !== null && typeof p[k] !== typeof d[k])) p[k] = d[k];
  return p;
}
function newGame(store, plat) {
  store = store && typeof store === "object" ? store : {};
  store.settings = fillSettings(store.settings);
  store.players = store.players && typeof store.players === "object" ? store.players : {};
  for (var id in store.players) store.players[id] = fixPlayer(store.players[id]);
  plat = plat || {};
  if (store.settings.speakMenus === null) store.settings.speakMenus = !!plat.speakMenus;
  return { store: store, S: store.settings, plat: plat, P: null, page: { id: "signin" }, pv: 1, live: null, dirty: false };
}
function W(G) { return WORDS[G.P.gender]; }
function dirty(G) { G.dirty = true; if (G.P) G.P.saved = Date.now(); }

// ---- How far you are ----------------------------------------------------------------------------------------------
function rec(P, id) { return P.c[id] || (P.c[id] = { step: 0, read: false, drill: -1, quiz: -1 }); }
function peek(P, id) { return P.c[id] || { step: 0, read: false, drill: -1, quiz: -1 }; }
function coursePassed(P, id) { return peek(P, id).quiz >= PASS && peek(P, id).drill >= 0; }
function examPassed(P, id) { return (P.exams[id] || 0) >= PASS; }
function partDone(P, p) { return examPassed(P, "part:" + p.id); }
function partsOf(stage) { return C.PARTS.filter(function (p) { return p.stage === stage; }); }
function partReady(P, p) { return p.list.every(function (c) { return coursePassed(P, c.id); }); }
function stageOpen(G, stage) { var i = ORDER.indexOf(stage); return G.S.open || i === 0 || !!G.P.grad[ORDER[i - 1]]; }
function partOpen(G, p) { var l = partsOf(p.stage), i = l.indexOf(p); return G.S.open || (stageOpen(G, p.stage) && (i === 0 || partDone(G.P, l[i - 1]))); }
function finalReady(P, stage) { return partsOf(stage).every(function (p) { return partDone(P, p); }); }
function partById(id) { return C.PARTS.filter(function (p) { return p.id === id; })[0]; }
function nextStep(G) {
  var P = G.P;
  var open = P.session && P.session.exam ? P.session : P.parked;
  if (open) return { label: "Go on with " + low(open.title) + ", question " + (open.i + 1) + " of " + open.items.length, act: "resume" };
  for (var s = 0; s < 3; s++) {
    if (P.grad[ORDER[s]]) continue;
    var parts = partsOf(ORDER[s]);
    for (var i = 0; i < parts.length; i++) {
      if (partDone(P, parts[i])) continue;
      for (var j = 0; j < parts[i].list.length; j++) { var c = parts[i].list[j]; if (!coursePassed(P, c.id)) return { label: c.name, act: "course:" + c.id }; }
      return { label: examName("part:" + parts[i].id), act: "exam:part:" + parts[i].id };
    }
    return { label: STAGES[ORDER[s]].exam, act: "exam:stage:" + ORDER[s] };
  }
  return { label: "Orders of the day", act: "orders" };
}
function rank(P) {
  if (P.grad.boot) { var r = "Private"; D.SOLDIER_RANKS.forEach(function (x) { if (P.total >= x[0]) r = x[1]; }); return r; }
  if (P.grad.training) return "Recruit";
  if (P.grad.school) return "Trainee";
  var n = 0; partsOf("school").forEach(function (p) { if (partDone(P, p)) n++; });
  return D.SCHOOL_RANKS[Math.min(3, n)];
}
function nextRank(P) { if (!P.grad.boot) return ""; for (var i = 0; i < D.SOLDIER_RANKS.length; i++) if (D.SOLDIER_RANKS[i][0] > P.total) return D.SOLDIER_RANKS[i][1] + " at " + D.SOLDIER_RANKS[i][0] + " merits"; return ""; }
function stageName(P) { return P.grad.boot ? "Soldier" : P.grad.training ? "Boot Camp" : P.grad.school ? "Military Training" : "Military School"; }
function practiced(P) { var n = 0; for (var k in P.em) if (E.BY[k] && P.em[k] >= PASS) n++; return n; }

// Merits and ribbons.
function merit(G, n) { G.P.merits += n; G.P.total += n; dirty(G); }
function ribbon(G, id) {
  if (G.P.ribbons[id]) return [];
  var r = D.RIBBONS.filter(function (x) { return x[0] === id; })[0]; if (!r) return [];
  G.P.ribbons[id] = today(G); merit(G, 20);
  (G.news = G.news || []).push("You earned a ribbon: " + r[1] + ". 20 merits.");
  return [snd("ribbon"), say("You earned a ribbon: " + r[1] + "!")];
}
function takeNews(G) { var n = G.news || []; G.news = []; return n; }

// ---- Pages --------------------------------------------------------------------------------------------------------
function go(G, id, extra) { G.page = Object.assign({ id: id }, extra || {}); G.pv++; G.live = null; return []; }
function start(G) {
  var cur = G.store.current && G.store.players[G.store.current];
  if (cur && !cur.pin) { G.P = cur; return home(G, "Welcome back, " + cur.name + "."); }
  return signin(G);
}
function signin(G, note) {
  G.P = null; go(G, "signin", { note: note || "" });
  var n = Object.keys(G.store.players).length;
  return [{ hush: true }, { amb: null }, { music: "firstcall" }, say((note ? note + " " : "") + "Welcome to Military School. " + (n ? "Who is reporting for duty? Choose your name, or make a new cadet." : "Sign up as a new cadet to begin."))];
}
function home(G, note) {
  var P = G.P, n = nextStep(G); go(G, "home", { note: note || "" });
  return [{ hush: true }, { amb: "amb_field", level: 0.6 }, say((note ? note + " " : "") + rank(P) + " " + P.name + ", " + stageName(P) + ". " + count(P.merits, "merit") + ". Next for you: " + dot(n.label))];
}
function hello(G) {
  var P = G.P, w = W(G);
  return [say("At ease, " + P.name + ". I am Colonel Whitaker, and this is my school. First come four years of Military School. After you graduate, field training. And then, boot camp. You will learn to lead, to think, and to help in an emergency.", "colonel"),
    say("And I am Drill Sergeant Briggs. When you hear me, you move! Is that clear" + (w.sir === "cadet" ? ", cadet" : "") + "?", "sergeant"),
    say("Psst. Hi! I'm Riley, your roommate. He's nice, really. Press Enter on the first button, and we'll start.", "buddy")];
}
function B(label, act, key, main, desc) {   // the letter or number of a button is always said first
  if (key && key.length === 1 && label.toUpperCase().indexOf(key.toUpperCase() + ". ") !== 0) label = key.toUpperCase() + ". " + label;
  return { t: "button", label: label, act: act, key: key || null, main: !!main, desc: desc || null }; }
function T(s) { return { t: "text", text: s }; }
function mark(x) { return x ? "passed" : "not passed yet"; }

function view(G) { var v = view2(G); v.scene = v.scene || scene(G, v); return v; }
function view2(G) {
  var p = G.page, P = G.P, S = G.S, items = [];
  switch (p.id) {
    case "signin":
      Object.keys(G.store.players).forEach(function (id) { var x = G.store.players[id]; items.push(B("Sign in as " + x.name + ", " + rank(x) + (x.pin ? ", with a PIN" : ""), "signin:" + id, null, !items.length)); });
      items.push(B("Sign up as a new cadet", "newplayer", "n", !items.length));
      if (Object.keys(G.store.players).length) items.push(B("Remove a cadet", "removeplayers"));
      items.push(B("Settings", "settings", "s"), B("Help", "help", "h"));
      if (G.plat.canQuit) items.push(B("Quit", "quit", "q"));
      return { id: "signin", title: "Military School: sign in", lines: [p.note || "", "Four years of military school, then field training, then boot camp, and a guide to " + E.LIST.length + " emergencies. Your progress is saved on this device under your name."].filter(Boolean), items: items };
    case "pin": { var x = G.store.players[p.who];
      return { id: "pin", title: "Sign in as " + x.name, lines: [p.note || "Type your PIN, then press Enter."], items: [{ t: "entry", id: "pin", label: "PIN", secret: true, submit: "pinok" }, B("Sign in", "pinok", null, true), B("Back", "signinpage")], back: "signinpage" }; }
    case "newplayer":
      return { id: "newplayer", title: "New cadet", lines: [p.note || "Fill in your papers. A PIN is not needed, but with one, nobody else can play as you."],
        items: [{ t: "entry", id: "name", label: "Your name", submit: "create" }, { t: "choose", label: "Your gender", options: GENDERS, value: p.gender || "none", act: "gender" },
          { t: "entry", id: "pin", label: "PIN (you may leave it empty)", secret: true, submit: "create" }, B("Report for duty", "create", null, true), B("Back", "signinpage")], back: "signinpage" };
    case "remove":
      Object.keys(G.store.players).forEach(function (id) { items.push(B("Remove " + G.store.players[id].name, "askremove:" + id)); }); items.push(B("Back", "signinpage", null, true));
      return { id: "remove", title: "Remove a cadet", lines: ["Everything that cadet has done will be deleted."], items: items, back: "signinpage" };
    case "askremove": { var y = G.store.players[p.who];
      return { id: "askremove", title: "Remove " + y.name + "?", lines: ["This cannot be undone."].concat(p.note ? [p.note] : []), items: (y.pin ? [{ t: "entry", id: "pin", label: "PIN of " + y.name, secret: true, submit: "doremove" }] : []).concat([B("No, keep " + y.name, "removeplayers", null, true), B("Yes, remove " + y.name, "doremove")]), back: "removeplayers" }; }
    case "home": return homeView(G);
    case "stage": return stageView(G);
    case "part": return partView(G);
    case "course": return courseView(G);
    case "lesson": return lessonView(G);
    case "quiz": return quizView(G);
    case "result": return resultView(G);
    case "review": return reviewView(G);
    case "live": return liveView(G);
    case "forge": return forgeView(G);
    case "ceremony": return ceremonyView(G);
    case "emergency": return emHome(G);
    case "ecat": return ecatView(G);
    case "em": return emView(G);
    case "yard": return yardView(G);
    case "store": return storeView(G);
    case "room": return roomView(G);
    case "record": return recordView(G);
    case "ribbons": return { id: "ribbons", title: "Your ribbons", lines: [count(Object.keys(P.ribbons).length, "ribbon") + " of " + D.RIBBONS.length + "."], items: D.RIBBONS.map(function (r) { return T((P.ribbons[r[0]] ? "Earned: " : "Not yet: ") + r[1] + ". To earn it, " + r[2] + "."); }).concat([B("Back", "record", "b", true)]), back: "record" };
    case "settings": return settingsView(G);
    case "help": return { id: "help", title: "Help", lines: [], items: helpLines().map(T).concat([B("Back", P ? "home" : "signinpage", "b", true)]), back: P ? "home" : "signinpage" };
  }
  return { id: "none", title: NAME, lines: [], items: [B("Home", P ? "home" : "signinpage", null, true)] };
}
function homeView(G) {
  var P = G.P, n = nextStep(G), o = P.orders.last === today(G), lines = [];
  if (G.page.note) lines.push(G.page.note);
  lines.push(rank(P) + " " + P.name + ". " + stageName(P) + ". " + count(P.merits, "merit") + ", " + count(Object.keys(P.ribbons).length, "ribbon") + ".");
  takeNews(G).forEach(function (x) { lines.push(x); });
  var st = function (s, key) { return B((ORDER.indexOf(s) + 1) + ". " + STAGES[s].name + ": " + (P.grad[s] ? "graduated" : stageOpen(G, s) ? count(passedIn(P, s), "course") + " of " + coursesIn(s) + " passed" : "locked, graduate from " + STAGES[ORDER[ORDER.indexOf(s) - 1]].name + " first"), "stage:" + s, key); };
  return { id: "home", title: "Home base", lines: lines, items: [
    B("Next: " + n.label, n.act, "n", true), st("school", "1"), st("training", "2"), st("boot", "3"),
    B("4. Emergency Center: what to do in " + E.LIST.length + " emergencies", "emergency", "4"),
    B("5. Orders of the day" + (o ? ": done for today" : ": eight questions, 40 merits") + (P.orders.streak > 1 ? ", " + P.orders.streak + " days in a row" : ""), "orders", "5"),
    B("6. Practice yard: every drill, any time", "yard", "6"), B("7. Your room and the camp store", "room", "7"), B("8. Service record and ribbons", "record", "8"),
    B("V. Save now", "save", "v"), B("S. Settings", "settings", "s"), B("H. Help", "help", "h"), B("O. Sign out", "signout", "o")].concat(G.plat.canQuit ? [B("Q. Save and quit", "quit", "q")] : []) };
}
function coursesIn(s) { return C.ALL.filter(function (c) { return c.stage === s; }).length; }
function passedIn(P, s) { return C.ALL.filter(function (c) { return c.stage === s && coursePassed(P, c.id); }).length; }
function stageView(G) {
  var P = G.P, s = G.page.stage, st = STAGES[s], items = [];
  partsOf(s).forEach(function (p, i) { var k = p.list.filter(function (c) { return coursePassed(P, c.id); }).length; items.push(B((i + 1) + ". " + p.name + ": " + (partDone(P, p) ? "finished" : partOpen(G, p) ? k + " of " + p.list.length + " passed" : "locked"), "part:" + p.id, String(i + 1), partOpen(G, p) && !partDone(P, p) && !items.some(function (x) { return x.main; }))); });
  items.push(B("F. " + st.exam + ", " + st.n + " questions: " + (P.grad[s] ? "passed with " + pct(P.exams["stage:" + s] || 0) : finalReady(P, s) || G.S.open ? "ready for you" : "opens when every part is finished"), "exam:stage:" + s, "f", finalReady(P, s) && !P.grad[s]));
  if (P.grad[s]) items.push(B("D. Read your " + (s === "school" ? "diploma" : "certificate"), "diploma:" + s, "d"));
  items.push(B("Back", "home", "b"));
  return { id: "stage", title: st.name, lines: [{ school: "Four years. In each course: learn, do the drill, pass the quiz. After each year comes an exam.", training: "You have your diploma. Now you train in the field.", boot: "Ten weeks. Yellow, red, white and blue. At the end waits the Forge." }[s]], items: items, back: "home" };
}
function partView(G) {
  var P = G.P, p = partById(G.page.part), items = [], ready = partReady(P, p);
  p.list.forEach(function (c, i) { var r = peek(P, c.id), ok = coursePassed(P, c.id); items.push(B((i + 1) + ". " + c.name + ": " + (ok ? "passed, " + pct(r.quiz) : r.read || r.step ? "started" : "new"), "course:" + c.id, String(i + 1), !ok && !items.some(function (x) { return x.main; }))); });
  items.push(B("E. " + examName("part:" + p.id) + ": " + (partDone(P, p) ? "passed with " + pct(P.exams["part:" + p.id]) : ready || G.S.open ? "ready for you" : "opens when all " + p.list.length + " courses are passed"), "exam:part:" + p.id, "e", ready && !partDone(P, p)), B("Back", "stage:" + p.stage, "b"));
  return { id: "part", title: p.name, lines: [p.about], items: items, back: "stage:" + p.stage };
}
function courseView(G) {
  var P = G.P, c = C.BY[G.page.course], r = peek(P, c.id), n = c.learn.length;
  var step = !r.read ? 0 : r.drill < 0 ? 1 : r.quiz < PASS ? 2 : 3;
  return { id: "course:" + c.id, title: c.name, lines: ["Teacher: " + roleName(c.who) + "."].concat(coursePassed(P, c.id) ? ["You passed this course. You can do any part again."] : []), items: [
    B("1. Learn: " + n + " short lessons" + (r.read ? ", done" : r.step ? ", go on at lesson " + (r.step + 1) : ""), "learn:" + c.id, "1", step === 0),
    B("2. Drill: " + c.drill.name + (r.drill >= 0 ? ", best " + pct(r.drill) : ""), "drill:" + c.id, "2", step === 1),
    B("3. Quiz: " + c.quiz.length + " questions" + (r.quiz >= 0 ? ", best " + pct(r.quiz) + ", " + mark(r.quiz >= PASS) : ""), "quiz:" + c.id, "3", step === 2),
    B("Back", "part:" + c.part, "b", step === 3)], back: "part:" + c.part };
}
function roleName(id) { return D.ROLES.filter(function (r) { return r.id === id; })[0].name; }
function lessonView(G) {
  var c = C.BY[G.page.course], i = G.page.step, l = c.learn[i], last = i === c.learn.length - 1;
  return { id: "lesson:" + c.id + i, title: c.name + ", lesson " + (i + 1) + " of " + c.learn.length + ": " + l[0], lines: [], items: [T(l[1]), B(last ? "N. Finish, and go to the drill" : "N. Next lesson", "next", "n", true, G.S.voicesOn ? null : l[1]), B("R. Read it again", "again", "r")].concat(i ? [B("P. Lesson before", "before", "p")] : []).concat([B("Back to the course", "course:" + c.id, "b")]), back: "course:" + c.id };
}
function openCourse(G, id) {
  var c = C.BY[id], p = partById(c.part), P = G.P;
  if (!partOpen(G, p)) return locked(p.stage !== "school" && !stageOpen(G, p.stage) ? "That is locked. Graduate from " + STAGES[ORDER[ORDER.indexOf(p.stage) - 1]].name + " first." : "That is locked. Pass the exam before it first.");
  go(G, "course", { course: id });
  var fresh = !P.c[id], ev = [{ hush: true }, { amb: c.stage === "school" ? "amb_class" : id === "night" ? "amb_night" : id === "w9" ? "amb_rain" : "amb_field", level: 0.8 }, say(c.name + ".")];
  if (fresh && id === "w1") ev = ev.concat([snd("bus"), say({ female: "Your hair goes up in a tight bun, off the collar.", male: "Three strokes of the clippers, and your hair is on the floor.", nonbinary: "You choose at the barber's: shaved, or a tight bun. Both look sharp.", none: "You choose at the barber's: shaved, or a tight bun. Both look sharp." }[P.gender] + " Riley got the bunk above yours.")]);
  if (fresh) ev.push(say("First learn, then do the drill, then pass the quiz."));
  return ev;
}
function locked(t) { return [snd("bad"), help(t)]; }
function openLesson(G, id, i) { var c = C.BY[id]; rec(G.P, id).step = i; dirty(G); go(G, "lesson", { course: id, step: i }); return [{ hush: true }, snd("page")].concat(readLesson(G)); }
function readLesson(G) { var c = C.BY[G.page.course], l = c.learn[G.page.step]; return [say(dot(l[0]) + " " + l[1], c.who)]; }

// ---- Questions ------------------------------------------------------------------------------------------------------
// One question: { q, o: [answers], r: number of the right one, why, snd, cap, src }
function ask(q, right, wrong, why, more) { var o = rng.shuffle([right].concat(wrong)); return Object.assign({ q: q, o: o, r: o.indexOf(right), why: why || "" }, more || {}); }
function courseQ(c) { return c.quiz.map(function (x) { return ask(x[0], x[1], [x[2], x[3]], x[4], { src: c.name }); }); }
function emQ(e) {
  var k = rng(), wrongDo = rng.shuffle(e.never).slice(0, 2), steps = rng.shuffle(e.steps);
  if (k < 0.4 && e.cat !== "ready") return ask(e.name + ". What do you do first?", e.steps[0], wrongDo, "", { src: e.name });
  if (k < 0.7) return ask(e.name + ". Which of these is right?", steps[0], wrongDo, "", { src: e.name });
  return ask(e.name + ". Which of these should you never do?", rng.pick(e.never), steps.slice(0, 2), "", { src: e.name });
}
function mix(list, n) { return rng.shuffle(list).slice(0, n); }
function allQ(filter) { var l = []; C.ALL.forEach(function (c) { if (filter(c)) l = l.concat(courseQ(c)); }); return l; }
function simQ(e) {
  return e.steps.map(function (s, i) {
    var wrong = i === 0 ? mix(e.never, 2) : [rng.pick(e.never), rng.pick(D.USELESS)];
    return ask(i === 0 ? e.name + ". " + dot(e.sign) + " What do you do first?" : i === e.steps.length - 1 ? "And last?" : rng.pick(["What next?", "Good. And then?", "Go on. What now?"]), s, wrong, "", { src: e.name });
  });
}
function orderQ(d) {
  return d.steps.slice(0, -1).map(function (s, i) { var rest = d.steps.slice(i + 1); return ask(i === 0 ? "Which comes first?" : "What is number " + (i + 1) + "?", s, mix(rest, 2), "", { src: d.name }); });
}
function signalQ(d, n) {
  var set = D.SIGNAL[d.set], rows = rng.shuffle(set.rows), out = [];
  for (var i = 0; i < Math.min(n || d.n, rows.length); i++) {
    var r = rows[i], right = set.sound ? r[0] : r[1], others = [];
    rng.shuffle(set.rows).forEach(function (x) { var a = set.sound ? x[0] : x[1]; if (a !== right && others.indexOf(a) < 0 && others.length < 2) others.push(a); });
    out.push(set.sound ? ask(set.ask, right, others, "It was " + r[2] + ".", { snd: r[1], cap: r[2], src: d.name || set.ask }) : ask(d.set === "branch" ? set.ask + " " + r[0] : set.ask + " " + r[0] + (set.tail ? " " + set.tail : "") + "?", right, others, "", { src: d.name }));
  }
  return out;
}
function examName(id) {
  var a = id.split(":");
  if (a[0] === "part") { var p = partById(a[1]); return p.stage === "school" ? "The " + { y1: "first", y2: "second", y3: "third", y4: "senior" }[a[1]] + " year exam" : p.stage === "training" ? (a[1] === "t1" ? "The basic skills test" : "The advanced skills test") : "The " + p.name.split(" ")[0].toLowerCase() + " phase test"; }
  if (a[0] === "stage") return STAGES[a[1]].exam;
  if (a[0] === "ecat") return "Readiness test: " + E.CATS.filter(function (c) { return c.id === a[1]; })[0].name;
  return "The big emergency exam";
}
function examItems(id) {
  var a = id.split(":");
  if (a[0] === "part") { var p = partById(a[1]); return mix(allQ(function (c) { return c.part === a[1]; }), p.list.length > 3 ? 20 : 10); }
  if (a[1] === "school") return rng.shuffle(mix(allQ(function (c) { return c.stage === "school"; }), 35).concat(mix(E.LIST, 5).map(emQ)));
  if (a[1] === "training") return rng.shuffle(mix(allQ(function (c) { return c.stage === "training"; }), 20).concat(mix(E.LIST, 5).map(emQ)));
  if (a[1] === "boot") return rng.shuffle(mix(allQ(function (c) { return c.stage === "boot"; }), 20).concat(mix(allQ(function (c) { return c.stage === "training"; }), 10), mix(allQ(function (c) { return c.stage === "school"; }), 10), mix(E.LIST, 10).map(emQ)));
  if (a[0] === "ecat") return mix(E.CATS.filter(function (c) { return c.id === a[1]; })[0].list, 10).map(emQ);
  return mix(E.LIST, 30).map(emQ);
}
function startExam(G, id) {
  var a = id.split(":"), P = G.P;
  if (a[0] === "part" && !G.S.open && !(partOpen(G, partById(a[1])) && partReady(P, partById(a[1]))) && !examPassed(P, id)) return locked("That exam opens when every course before it is passed.");
  if (a[0] === "stage" && !G.S.open && !finalReady(P, a[1])) return locked("The final exam opens when every part is finished.");
  if ((P.session && P.session.exam && P.session.id === id) || (P.parked && P.parked.id === id)) return act(G, "resume");
  var items = examItems(id), who = a[0] === "ecat" || a[0] === "etest" ? "doc" : a[0] === "stage" ? STAGES[a[1]].who : partById(a[1]).stage === "school" ? "colonel" : "sergeant";
  return startQuiz(G, { kind: "exam", id: id, exam: true, title: examName(id), who: who, items: items, back: a[0] === "part" ? "part:" + a[1] : a[0] === "stage" ? "stage:" + a[1] : a[0] === "ecat" ? "ecat:" + a[1] : "emergency" },
    examName(id) + ". " + items.length + " questions, and you need 70 percent. Take your time. If you leave, your place is kept.");
}
function startQuiz(G, q, intro) {
  if (G.P.session && G.P.session.exam) G.P.parked = G.P.session;   // an unfinished exam waits here
  q.i = 0; q.good = 0; q.missed = []; q.gone = []; q.t0 = Date.now(); G.P.session = q; dirty(G); go(G, "quiz", { n: 0 });
  return [{ hush: true }, { amb: "amb_class", level: 0.5 }].concat(intro ? [say(intro, q.who)] : [], readQ(G));
}
function readQ(G) {
  var q = G.P.session, it = q.items[q.i], n = 0;
  var opts = it.o.map(function (o, i) { return q.gone.indexOf(i) >= 0 ? "" : (i + 1) + ": " + dot(o); }).filter(Boolean).join(" ");
  var head = say((q.exam ? "Question " + (q.i + 1) + ". " : "") + it.q, q.who);
  return it.snd ? [head, { after: it.snd }, say(opts, q.who)] : [head, say(opts, q.who)];
}
function quizView(G) {
  var q = G.P.session, it = q.items[q.i], items = [], first = true;
  it.o.forEach(function (o, i) { if (q.gone.indexOf(i) >= 0) return; items.push(B((i + 1) + ". " + o, "answer:" + i, String(i + 1), first, first && !G.S.voicesOn ? it.q : null)); first = false; });
  items.push(B(it.snd ? "R. Play it again" : "R. Read it again", "again", "r"));
  if (!q.exam && q.gone.length < 1) items.push(B("H. Use a hint card, you have " + G.P.hints, "hint", "h"));
  items.push(B(q.exam ? "L. Leave, and keep your place" : "L. Leave", "leave", "l"));
  return { id: "quiz" + q.i + "." + q.t0, title: q.title + ", " + (q.i + 1) + " of " + q.items.length, lines: [q.last || "", it.q].concat(it.cap && !G.S.sounds ? ["The sound: " + it.cap + "."] : []).filter(Boolean), items: items, back: "leave" };
}
function answer(G, i) {
  var P = G.P, q = P.session, it = q.items[q.i], ok = i === it.r, right = it.o[it.r], ev = [{ hush: true }];
  if (!it.o[i] || q.gone.indexOf(i) >= 0) return [];
  P.asked++; if (ok) { P.right++; q.good++; } else q.missed.push({ q: it.q, a: right, why: it.why, src: it.src });
  if (q.exam) { ev.push(snd("click")); q.last = ""; }
  else {
    var praise = rng.pick(["Correct.", "Right.", "Yes.", "Outstanding.", "That's it."]);
    q.last = ok ? praise + (it.why && it.why !== right ? " " + it.why : "") : "No. The answer is: " + dot(right) + (it.why ? " " + it.why : "");
    ev.push(snd(ok ? "good" : "bad"), say(q.last, q.who));
  }
  q.i++; q.gone = []; dirty(G);
  if (q.i >= q.items.length) return ev.concat(finishQuiz(G));
  G.pv++; G.page.n = q.i;
  return ev.concat(readQ(G));
}
function finishQuiz(G) {
  var P = G.P, q = P.session, score = q.good / q.items.length, ok = score >= PASS, ev = [], lines = [], next = null, again = null;
  P.session = null; G.missed = q.missed; dirty(G);
  var tally = q.good + " of " + q.items.length + " right, " + pct(score) + ".";
  if (score === 1 && q.kind !== "sim" && q.kind !== "drill") ev = ev.concat(ribbon(G, "perfect"));
  if (q.kind === "drill") return ev.concat(drillDone(G, q.spec, score, tally + (q.spec.timed ? " It took you " + Math.max(1, Math.round((Date.now() - q.t0) / 1000)) + " seconds. A soldier has nine. No rush here, but try again and beat your time." : ""), q.ret));
  if (q.kind === "course") {
    var r = rec(P, q.id), first = r.quiz < PASS && ok; r.quiz = Math.max(r.quiz, score);
    if (first) merit(G, 25);
    lines.push(tally, ok ? "You passed the quiz!" + (first ? " 25 merits." : "") : "You need 70 percent. Look at what you missed, and try again.");
    if (q.id === "values" && ok) ev = ev.concat(ribbon(G, "honor"));
    if (ok && r.drill < 0) lines.push("Now do the drill, and this course is finished.");
    next = ok ? (r.drill < 0 ? B("Go to the drill", "drill:" + q.id, "n", true) : stepButton(G)) : null; again = "quiz:" + q.id;
  } else if (q.kind === "sim") {
    P.em[q.id] = Math.max(P.em[q.id] || 0, score); merit(G, ok ? 5 : 1);
    lines.push(tally, score === 1 ? "Perfect. You would have been a real help." : ok ? "Well done. You know what to do." : "Good that you practiced here first. Read the steps once more, and try again.");
    var n = practiced(P); if (n >= 10) ev = ev.concat(ribbon(G, "ready1")); if (n >= 50) ev = ev.concat(ribbon(G, "ready2")); if (n >= E.LIST.length) ev = ev.concat(ribbon(G, "ready3"));
    lines.push("You can handle " + n + " of " + E.LIST.length + " emergencies.");
    next = B("N. Another emergency", "random", "n", ok); again = "sim:" + q.id;
  } else if (q.kind === "orders") {
    var d = today(G), o = P.orders;
    if (o.last !== d) { o.streak = o.last === dayBefore(d) ? o.streak + 1 : 1; o.last = d; o.best = Math.max(o.best, o.streak); merit(G, 40); lines.push(tally, "Orders of the day done. 40 merits. " + count(o.streak, "day") + " in a row."); }
    else lines.push(tally, "Good practice. The merits come once a day.");
    if (o.streak >= 3) ev = ev.concat(ribbon(G, "streak3")); if (o.streak >= 7) ev = ev.concat(ribbon(G, "streak7"));
    next = stepButton(G); q.back = "home";
  } else {   // exams
    var had = examPassed(P, q.id), a = q.id.split(":"); P.exams[q.id] = Math.max(P.exams[q.id] || 0, score);
    if (ok && !had) merit(G, a[0] === "stage" ? 200 : a[0] === "ecat" ? 40 : 75);
    if (ok) { ({ "part:y1": "year1", "part:y2": "year2", "part:y3": "year3", "etest:all": "emexam" })[q.id] && (ev = ev.concat(ribbon(G, { "part:y1": "year1", "part:y2": "year2", "part:y3": "year3", "etest:all": "emexam" }[q.id]))); }
    if (ok && a[0] === "stage" && !P.grad[a[1]] && finalReady(P, a[1])) { P.grad[a[1]] = d2(G); ev = ev.concat(ribbon(G, { school: "diploma", training: "field", boot: "boot" }[a[1]])); return ev.concat(ceremony(G, a[1], score)); }
    lines.push(tally, ok ? "You passed!" + (had ? "" : " " + (a[0] === "stage" ? 200 : a[0] === "ecat" ? 40 : 75) + " merits.") + (a[0] === "part" && !had && partById(a[1]).stage === "school" ? " Your rank is now " + rank(P) + "." : "") : "You need 70 percent. That is all right. Read what you missed, study, and come back.");
    next = ok ? stepButton(G) : null; again = "exam:" + q.id;
  }
  return result(G, { title: q.title + ": " + (ok ? "passed" : "not yet"), lines: lines, ok: ok, next: next, again: again, back: q.back, who: q.who, big: q.exam }, ev);
}
function d2(G) { return today(G); }
function stepButton(G) { var n = nextStep(G); return B("N. Next: " + n.label, n.act, "n", true); }
function result(G, r, ev) {
  var missed = G.missed || []; r.missed = missed.length; go(G, "result", r); r.news = takeNews(G);
  return [snd(r.ok ? (r.big ? "fanfare" : "good") : "bad")].concat(r.big && r.ok ? [snd("cheer", 0, 0.7)] : [], [say(r.lines.join(" "), r.who)], ev || []);
}
function resultView(G) {
  var r = G.page, items = [];
  if (r.next) items.push(r.next);
  if (r.missed) items.push(B("M. Read what you missed, " + r.missed, "review", "m", !r.next));
  if (r.again) items.push(B("A. Do it again", r.again, "a", !r.next && !r.missed));
  items.push(B("Back", r.back || "home", "b"));
  return { id: "result", title: r.title, lines: r.lines.concat(r.news || []), items: items, back: r.back || "home" };
}
function reviewView(G) { var l = G.missed || []; return { id: "review", title: "What you missed", lines: [], items: l.map(function (m) { return T(m.src + ". " + (m.src && m.q.indexOf(m.src) === 0 ? m.q.slice(m.src.length + 2) : m.q) + " The answer: " + dot(m.a) + (m.why ? " " + m.why : "")); }).concat([B("Back", "unreview", "b", true)]), back: "unreview" }; }

// ---- Drills: which one, and what it gives -----------------------------------------------------------------------------
function startDrill(G, d, ret) {
  var who = d.k === "react" ? D.REACT[d.set].who : ret.course ? C.BY[ret.course].who : "sergeant", back = ret.course && !ret.forge ? "course:" + ret.course : ret.forge ? "home" : ret.back || "yard";
  ret.backTo = back;
  if (d.k === "forge") return openForge(G);
  if (d.k === "order") return startQuiz(G, { kind: "drill", title: d.name, who: who, items: orderQ(d), spec: d, ret: ret, back: back }, dot(d.name) + " " + d.say);
  if (d.k === "signal") return startQuiz(G, { kind: "drill", title: d.name, who: who, items: signalQ(d), spec: d, ret: ret, back: back }, dot(d.name));
  var L = { kind: d.k, d: d, ret: ret, who: who, phase: "intro", t: 0, back: back }, lv = G.S.level;
  L.level = lv; L.noRush = G.S.noRush;
  if (d.k === "beat") { L.iv = 60 / (d.bpm * (d.set !== "exact" && !/CPR|breath/i.test(d.name) && lv === "easy" ? 0.8 : 1)); L.n = d.n; L.hits = 0; L.hit = {}; L.err = 0; L.errs = 0; L.next = 0; L.done = 0; L.wrong = 0; L.win = Math.min(L.iv * 0.45, lv === "easy" ? 0.28 : lv === "hard" ? 0.13 : 0.2); }
  if (d.k === "react") { var set = D.REACT[d.set], q = []; while (q.length < d.n) { var s = rng.shuffle(set.cues); if (q.length && s[0] === q[q.length - 1]) s.reverse(); q = q.concat(s); } L.q = q.slice(0, d.n); L.set = set; L.i = -1; L.good = 0; L.limit = L.noRush ? 0 : lv === "easy" ? 0 : (lv === "hard" ? 2 : 4) * (d.fast ? 0.8 : 1); }
  if (d.k === "aim") { L.n = d.n; L.i = 0; L.score = 0; L.bulls = 0; newTarget(L); L.beep = 0; L.drift = d.drift && lv !== "easy" && !L.noRush ? (lv === "hard" ? 1 : 1.8) : 0; L.limit = L.noRush || lv === "easy" ? 0 : lv === "hard" ? 9 : 16; }
  if (d.k === "nav") { L.i = 0; L.h = 0; L.x = 0; L.y = 0; L.walked = 0; L.good = 0; L.turn = lv === "hard" ? 15 : 45; }
  if (d.k === "memory") { L.len = d.from; L.good = 0; L.rounds = d.to - d.from + 1; L.tries = 0; }
  go(G, "live"); G.live = L;
  return [{ hush: true }, { amb: d.set === "watch" ? "amb_night" : "amb_field", level: 0.4 }, snd("whistle", 0, 0.7), say(dot(d.name) + " " + instr(L), who)];
}
var KEYWORD = { up: "Up arrow", down: "Down arrow", left: "Left arrow", right: "Right arrow", space: "Space" };
function keysText(set) { return Object.keys(set.keys).map(function (k) { return KEYWORD[k] + ": " + dot(low(set.keys[k])); }).join(" "); }
function instr(L) {
  var d = L.d;
  if (d.k === "beat") return d.say + (L.noRush ? " No rush is on, so go at your own speed." : " Four high ticks count you in.");
  if (d.k === "react") return (d.set === "watch" ? "It is dark. Listen to each sound. " : "Listen, and press the right key. ") + keysText(L.set);
  if (d.k === "aim") return "The beep tells you on which side the target is. Move with the Left and Right arrows, until you hear the high tone in the middle. Then press Space to fire. " + L.n + " shots.";
  if (d.k === "nav") return "You face north. Left and Right arrows turn you, " + L.turn + " degrees each time. Up arrow walks 100 meters. S tells where you are. Press Space when you think you are at the point. " + d.legs[0].t;
  return "Listen to the moves, then press the same arrows in the same order. It starts with " + d.from + ", and ends with " + d.to + ".";
}
function drillDone(G, d, score, text, ret) {
  var P = G.P, ev = [], lines = [], key = d.name, first = !(key in P.drills), best = P.drills[key] || 0, next = null;
  score = clamp(score, 0, 1); G.live = null;
  if (d.k !== "order" && d.k !== "signal") G.missed = [];
  P.drills[key] = Math.max(best, score); dirty(G);
  var gain = first ? 10 + Math.round(score * 10) : score > best ? 5 : 1; merit(G, gain);
  if (/^CPR/.test(key) && score >= 0.8) ev = ev.concat(ribbon(G, "cpr"));
  if (d.k === "aim" && score >= 0.6) ev = ev.concat(ribbon(G, "marksman"));
  if (d.k === "aim" && score >= 0.9) ev = ev.concat(ribbon(G, "expert"));
  if (d.k === "nav" && score >= 0.999) ev = ev.concat(ribbon(G, "navigator"));
  if (d.k === "memory" && score >= 0.999) ev = ev.concat(ribbon(G, "memory"));
  if (d.k === "react" && score >= 0.999) ev = ev.concat(ribbon(G, d.set === "watch" ? "guard" : "drillstar"));
  if (d.k === "signal" && score >= 0.999 && (d.set === "morse" || d.set === "alarm")) ev = ev.concat(ribbon(G, d.set));
  if (ret.forge) return forgeNext(G, score, text, ev);
  lines.push(text, grade(G, score) + " " + count(gain, "merit") + ".");
  if (ret.course) {
    var r = rec(P, ret.course); r.drill = Math.max(r.drill, score); dirty(G);
    next = r.quiz < PASS ? B("N. On to the quiz", "quiz:" + ret.course, "n", true) : stepButton(G);
  }
  return result(G, { title: d.name + ": " + pct(score), lines: lines, ok: true, next: next, again: ret.course ? "drill:" + ret.course : "yarddrill:" + ret.yard, back: ret.backTo, who: ret.course ? C.BY[ret.course].who : "sergeant" }, ev);
}
function grade(G, s) { var w = W(G).sir; return s >= 0.9 ? "Outstanding, " + w + "!" : s >= 0.7 ? "Good work, " + w + "." : s >= 0.5 ? "Not bad. You can do better, and you will." : "You finished, and that counts. Come back and practice it."; }

// ---- Live drills ---------------------------------------------------------------------------------------------------------
function newTarget(L) { L.target = (rng() < 0.5 ? -1 : 1) * (3 + Math.floor(rng() * 6)) / 10; L.pos = 0; L.at = 0; L.shotT = 0; }
function tick(G, dt, busy) {
  var L = G.live; if (!L) return [];
  L.t += dt;
  if (L.phase === "intro") { if (busy || L.t < 0.7) return []; L.phase = "go"; L.t = 0; L.bt = 0; return L.kind === "react" ? nextCue(G, L) : L.kind === "memory" ? sayMoves(L) : L.kind === "nav" ? [snd("step_gravel")] : []; }
  return { beat: beatTick, react: reactTick, aim: aimTick, nav: function () { return []; }, memory: memoryTick }[L.kind](G, L, dt, busy);
}
function beatSide(L, k) { return L.d.alt ? (k % 2 ? 1 : -1) : 0; }
function beatTick(G, L, dt) {
  if (L.noRush) return [];
  L.bt += dt; var ev = [];
  while (L.next * L.iv <= L.bt) {
    var k = L.next++;
    if (k < 4) ev.push(snd("tickhi")); else if (k < 4 + L.n) { ev.push(snd("tick", beatSide(L, k - 4) * 0.7, 0.7)); }
  }
  if (L.bt > (4 + L.n - 1) * L.iv + L.win + 0.15) {
    var avg = L.errs ? L.err / L.errs : 0;
    return ev.concat(drillDone(G, L.d, L.hits / L.n, L.hits + " of " + L.n + " on the beat." + (L.hits < L.n * 0.95 && Math.abs(avg) > 0.05 ? (avg < 0 ? " You are a little early. Wait for the tick." : " You are a little late. Feel the next tick coming.") : ""), L.ret));
  }
  return ev;
}
function beatKey(G, L, k) {
  var side = k === "left" ? -1 : k === "right" ? 1 : 0;
  if (["left", "right", "space", "up"].indexOf(k) < 0 || (L.d.alt && !side)) return [];
  if (L.noRush) {
    if (L.d.alt && side !== beatSide(L, L.done)) { L.wrong++; return [snd("bad", 0, 0.5)]; }
    L.done++; L.hits = L.done;
    if (L.done >= L.n) return [snd(L.d.sound, side * 0.6)].concat(drillDone(G, L.d, 1 - L.wrong / (L.n + L.wrong), L.n + " done, at your own speed.", L.ret));
    return [snd(L.d.sound, side * 0.6)];
  }
  var t = L.bt - 0.04, b = Math.round(t / L.iv), err = t - b * L.iv, i = b - 4;
  if (i >= 0 && i < L.n) { L.err += err; L.errs++; if (!L.hit[i] && Math.abs(err) <= L.win && (!L.d.alt || side === beatSide(L, i))) { L.hit[i] = 1; L.hits++; } }
  return [snd(L.d.sound, side * 0.6, 0.8)];
}
function nextCue(G, L) {
  L.i++; L.cueT = 0; L.wait = 0;
  if (L.i >= L.q.length) return drillDone(G, L.d, L.good / L.q.length, L.good + " of " + L.q.length + " right.", L.ret);
  var c = L.q[L.i]; L.cue = c[3] || c[1]; L.phase = "go"; L.last = "";
  return (c[2] ? [snd(c[2], c[0] === "left" ? 0.6 : c[0] === "right" ? -0.6 : 0)] : []).concat(c[1] ? [say(c[1], L.who, true)] : [{ status: L.cue }]);
}
function reactTick(G, L, dt, busy) {
  if (L.wait) { L.wait -= dt; return L.wait <= 0 && !busy ? nextCue(G, L) : (L.wait = Math.max(0.01, L.wait), []); }
  if (busy) return [];
  L.cueT += dt;
  if (L.limit && L.cueT > L.limit + (L.set.mix ? 1.5 : 0)) return cueWrong(L, "Too slow. ");
  return [];
}
function cueWrong(L, t) { var c = L.q[L.i]; L.wait = 0.4; L.last = t + L.set.keys[c[0]] + " is " + KEYWORD[c[0]] + "."; return [snd("bad"), say((c[3] ? c[3] + ". " : "") + L.last, L.who, true)]; }
function reactKey(G, L, k) {
  if (L.phase === "intro" || L.wait || !L.set.keys[k]) return [];
  if (k !== L.q[L.i][0]) return [{ hush: true }].concat(cueWrong(L, "No. "));
  L.good++; L.wait = 0.45; L.last = "Yes: " + L.set.keys[k];
  return [{ hush: true }, snd("good", 0, 0.8)];
}
function aimTick(G, L, dt) {
  L.shotT += dt; L.beep -= dt; var ev = [], off = Math.round((L.target - L.pos) * 10) / 10;
  if (L.drift) { L.at += dt; if (L.at >= L.drift) { L.at = 0; L.target = clamp(L.target + (rng() < 0.5 ? -0.1 : 0.1), -1, 1); } }
  if (L.beep <= 0) { var a = Math.abs(off); L.beep = a < 0.05 ? 0.28 : 0.35 + a * 0.35; ev.push(a < 0.05 ? snd("lock") : snd("beep", clamp(off * 1.6 + (off > 0 ? 0.25 : -0.25), -1, 1), 1 - a * 0.4)); }
  if (L.limit && L.shotT > L.limit) return ev.concat(fire(G, L, true));
  return ev;
}
function fire(G, L, late) {
  var a = Math.abs(L.target - L.pos), s = late ? 0 : a < 0.05 ? 1 : a < 0.15 ? 0.7 : a < 0.25 ? 0.4 : 0, side = L.target > L.pos ? "left" : "right", ev = [snd(late ? "bad" : "shot")];
  L.score += s; if (s === 1) L.bulls++; L.i++;
  L.last = late ? "Out of time." : s === 1 ? rng.pick(["Bullseye!", "Dead center!", "Right in the middle!"]) : s ? "A hit, a little to the " + side + "." : "A miss, to the " + side + ".";
  if (s) ev.push(snd("target", 0, 0.7));
  if (L.i >= L.n) return ev.concat(drillDone(G, L.d, L.score / L.n, L.last + " " + count(L.bulls, "bullseye") + " in " + L.n + " shots.", L.ret));
  ev.push(say(L.last, L.who, true)); newTarget(L); L.beep = 1.1; return ev;
}
function heading(h) { return ["north", "north by northeast", "", "northeast", "", "", "east", "", "", "southeast", "", "", "south", "", "", "southwest", "", "", "west", "", "", "northwest", "", ""][h / 15] || ""; }
function head2(h) { var n = [0, 45, 90, 135, 180, 225, 270, 315].indexOf(h) >= 0 ? ", " + heading(h) : ""; return (h < 100 ? "0" : "") + (h < 10 ? "0" : "") + h + " degrees" + n; }
function narr(G, t) { return G.S.speech || G.plat.name !== "linux" ? help(t) : say(t, "narrator", true); }
function navKey(G, L, k) {
  var leg = L.d.legs[L.i];
  if (L.phase === "intro") { if (k !== "space") { L.phase = "go"; } else return []; }
  if (k === "left" || k === "right") { L.h = (L.h + (k === "left" ? 360 - L.turn : L.turn)) % 360; L.last = head2(L.h); return [{ hush: true }, snd("tick", k === "left" ? -0.8 : 0.8), narr(G, L.last)]; }
  if (k === "up") { var a = L.h * Math.PI / 180; L.x += Math.sin(a); L.y += Math.cos(a); L.walked++; L.last = L.walked * 100 + " meters"; return [{ hush: true }, snd("step_gravel", -0.3), narr(G, L.last)]; }
  if (k === "s") { return [{ hush: true }, narr(G, "You face " + head2(L.h) + ". Since the last point, you walked " + L.walked * 100 + " meters. " + leg.t)]; }
  if (k !== "space") return [];
  var b = leg.b * Math.PI / 180, off = Math.sqrt(Math.pow(L.x - Math.sin(b) * leg.d, 2) + Math.pow(L.y - Math.cos(b) * leg.d, 2)), s = off < 0.5 ? 1 : off < 1.6 ? 0.5 : 0, was = L.i + 1;
  L.good += s; L.i++; L.x = L.y = 0; L.walked = 0;
  L.last = (s === 1 ? "That's it! You are right on point " + was + "." : "You are " + Math.round(off * 100) + " meters off. The point was " + leg.d * 100 + " meters at " + head2(leg.b) + ".") + (leg.why ? " " + leg.why : "");
  if (L.i >= L.d.legs.length) return [{ hush: true }].concat(drillDone(G, L.d, L.good / L.d.legs.length, L.last + " Course finished.", L.ret));
  return [{ hush: true }, snd(s === 1 ? "good" : "bad"), say(L.last + (s < 1 ? " I put you on it." : "") + " You still face " + head2(L.h) + ". " + L.d.legs[L.i].t, L.who)];
}
function sayMoves(L) {
  L.moves = []; for (var i = 0; i < L.len; i++) L.moves.push(rng.pick(["left", "right", "up", "down"])); L.k = 0; L.phase = "listen"; L.t = 0;
  return [say(L.moves.map(function (m) { return m.charAt(0).toUpperCase() + m.slice(1); }).join(". ") + ".", L.who)];
}
function memoryTick(G, L, dt, busy) {
  if (L.phase === "listen" && !busy && L.t > 0.5) { L.phase = "go"; return [snd("tickhi")]; }
  if (L.phase === "gap") { if (busy || L.t < 0.6) return []; if (L.len > L.d.to) return drillDone(G, L.d, L.good / L.rounds, "You kept " + L.good + " of " + L.rounds + " orders in your head.", L.ret); return sayMoves(L); }
  return [];
}
function memoryKey(G, L, k) {
  if (L.phase === "listen" && L.t > 0.3) { L.phase = "go"; if (["left", "right", "up", "down"].indexOf(k) >= 0) return [{ hush: true }].concat(memoryKey(G, L, k)); }
  if (L.phase !== "go" || ["left", "right", "up", "down"].indexOf(k) < 0) return [];
  if (k === L.moves[L.k]) {
    L.k++; var ev = [snd("tick", k === "left" ? -0.8 : k === "right" ? 0.8 : 0)];
    if (L.k < L.moves.length) return ev;
    L.good++; L.len++; L.tries = 0; L.phase = "gap"; L.t = 0; L.last = "Right!"; return ev.concat([snd("good")]);
  }
  L.phase = "gap"; L.t = 0; L.tries++; L.last = "It was: " + L.moves.join(", ") + ".";
  if (L.tries > 1 || L.level === "hard") { L.len++; L.tries = 0; return [snd("bad"), say(L.last, L.who, true)]; }
  return [snd("bad"), say(L.last + " Once more, with new moves.", L.who, true)];
}
function liveKey(G, k) {
  var L = G.live;
  if (k === "escape") { G.live = null; return [{ hush: true }].concat(act(G, L.back)); }
  if (k === "t" || k === "r") { L.t = 0; if (L.kind === "beat" && L.phase !== "intro") return []; return [{ hush: true }, say(L.kind === "nav" ? "Left and Right turn, Up walks, S tells where you are, Space marks the point. " + L.d.legs[L.i].t : L.kind === "react" ? keysText(L.set) + (L.phase !== "intro" && !L.wait && L.cue ? " Now: " + L.cue : "") : instr(L), L.who)].concat(L.kind === "react" && L.phase !== "intro" && !L.wait && L.q[L.i][2] ? [{ after: L.q[L.i][2] }] : []); }
  if (L.phase === "intro" && L.kind !== "nav" && L.t > 0.5 && k === "space") { L.phase = "intro"; L.t = 0.7; return [{ hush: true }]; }
  return { beat: beatKey, react: reactKey, aim: aimKey, nav: navKey, memory: memoryKey }[L.kind](G, L, k);
}
function aimKey(G, L, k) {
  if (L.phase === "intro") return [];
  if (k === "left" || k === "right") { L.pos = clamp(Math.round((L.pos + (k === "left" ? -0.1 : 0.1)) * 10) / 10, -1, 1); L.beep = 0.05; return []; }
  return k === "space" ? fire(G, L) : [];
}
function liveView(G) {
  var L = G.live, items = [], K = function (k, label, main) { items.push(B(label, "k:" + k, null, main)); };
  if (!L) return { id: "none", title: NAME, lines: [], items: [B("Home", "home", null, true)] };
  if (L.kind === "beat") { if (L.d.alt) { K("left", "Left", true); K("right", "Right"); } else K("space", L.d.word + " (Space)", true); }
  if (L.kind === "react") Object.keys(L.set.keys).forEach(function (k, i) { K(k, KEYWORD[k] + ": " + L.set.keys[k], !i); });
  if (L.kind === "aim") { K("left", "Aim left"); K("right", "Aim right"); K("space", "Fire (Space)", true); }
  if (L.kind === "nav") { K("left", "Turn left"); K("right", "Turn right"); K("up", "Walk 100 meters", true); K("space", "This is the point (Space)"); K("s", "S: where am I?"); }
  if (L.kind === "memory") ["left", "up", "down", "right"].forEach(function (k, i) { K(k, KEYWORD[k], !i); });
  K("r", "R: say it again"); K("escape", "Stop (Escape)");
  return { id: "live" + L.d.name, title: L.d.name, lines: [], items: items, live: true, back: L.back };
}

// ---- The Forge ------------------------------------------------------------------------------------------------------------
var FORGE = [
  { t: "Night one. The march out", s: "It is zero two hundred, and it rains. Forty pounds on your back. Riley hums a song. Left, right, on the beat.", d: { k: "beat", name: "Forge: night march", bpm: 100, n: 28, alt: true, word: "Step", sound: "step_gravel", say: "Left arrow, Right arrow, on the beat." } },
  { t: "Day two. The course", s: "The sun comes up, and there it is: walls, wire and mud. The sergeant is already there. He is always already there.", d: { k: "react", set: "obstacle", n: 10, name: "Forge: obstacle course" } },
  { t: "Day two. A teammate is down", s: "Private Lopez fell into a ravine. In this exercise his leg bleeds badly. You are the lifesaver. What does MARCH say?", d: { k: "order", name: "Forge: save your teammate", say: "Put the care in order.", steps: ["Massive bleeding: stop it", "Airway: make sure it is open", "Respiration: check the chest, and help the breathing", "Circulation: check for shock", "Hypothermia: keep him warm, and protect the head"] } },
  { t: "Night three. Your watch", s: "Everyone sleeps but you. The fire is out. Listen.", d: { k: "react", set: "watch", n: 8, name: "Forge: the watch" } },
  { t: "Night three. Find the way", s: "The radio is dead. You have a compass, and ten people who trust you.", d: { k: "nav", name: "Forge: find the way", legs: [{ b: 225, d: 2, t: "First, azimuth 225, southwest, 200 meters." }, { b: 315, d: 3, t: "Then azimuth 315, northwest, 300 meters." }] } },
  { t: "The last morning. The march home", s: "Ten miles to go. Riley's pack is on your back too, for the last hill. You can hear the drums. Don't quit now.", d: { k: "beat", name: "Forge: the march home", bpm: 110, n: 40, alt: true, word: "Step", sound: "step_gravel", say: "Left, right, all the way home." } }
];
function openForge(G) { if (!G.P.forge) G.P.forge = { i: 0, s: [] }; dirty(G); go(G, "forge"); return [{ hush: true }, { amb: "amb_rain", level: 1 }, say(FORGE[G.P.forge.i].t + ". " + FORGE[G.P.forge.i].s)]; }
function forgeView(G) { var f = G.P.forge, x = FORGE[f.i]; return { id: "forge" + f.i, title: "The Forge, part " + (f.i + 1) + " of " + FORGE.length + ": " + x.t, lines: (f.last ? [f.last] : []).concat([x.s]), items: [B("N. Go: " + x.d.name.replace("Forge: ", ""), "forgego", "n", true, G.S.voicesOn ? null : x.s), B("Rest here. Your place is kept", "course:w9", "b")], back: "course:w9" }; }
function forgeNext(G, score, text, ev) {
  var f = G.P.forge; f.s.push(score); f.i++; f.last = text; dirty(G);
  if (f.i < FORGE.length) { var e = openForge(G); return [{ hush: true }, snd("good"), say(text + " " + grade(G, score), "sergeant")].concat(e.slice(1), ev); }
  var avg = f.s.reduce(function (a, b) { return a + b; }, 0) / f.s.length, P = G.P; P.forge = null;
  var r = rec(P, "w9"), first = r.drill < 0; r.drill = Math.max(r.drill, avg); if (first) merit(G, 100); ev = ev.concat(ribbon(G, "forge")); G.missed = [];
  return result(G, { title: "You came through the Forge", big: true, ok: true, who: "sergeant", next: r.quiz < PASS ? B("N. On to the quiz", "quiz:w9", "n", true) : stepButton(G), back: "course:w9",
    lines: [text, "Torches. A fire. The whole company stands in a circle, muddy and proud. The sergeant puts the beret in your hand, and says quietly: well done, " + P.name + ".", "Your score for the Forge: " + pct(avg) + "." + (first ? " 100 merits." : "")] }, ev);
}

// ---- Graduations --------------------------------------------------------------------------------------------------------------
function diploma(G, s) {
  var P = G.P, w = W(G), they = w.he === "they", score = pct(P.exams["stage:" + s] || 0);
  if (s === "school") return "Military School. Let it be known that " + P.name + " has finished four years of study, and passed the final exam with " + score + ". " + (they ? "They have" : w.he === "she" ? "She has" : "He has") + " shown honor, courage and care for others. Signed, Colonel Whitaker. " + P.grad.school + ".";
  if (s === "training") return "Field Training Certificate. " + P.name + " finished basic and advanced skills, and passed the field final with " + score + ". " + (they ? "Their" : w.he === "she" ? "Her" : "His") + " boots were dirty, and " + w.his + " heart was in it. Signed, Drill Sergeant Briggs. " + P.grad.training + ".";
  return "Certificate of Graduation, Boot Camp. " + P.name + " came through ten weeks and the Forge, and passed the final exam with " + score + ". From today, " + w.he + (they ? " are" : " is") + " a soldier. Signed, Colonel Whitaker and Drill Sergeant Briggs. " + P.grad.boot + ".";
}
function ceremony(G, s, score) {
  var P = G.P, w = W(G), l;
  if (s === "school") l = [["colonel", "Class, attention! Four years ago, you came through that gate, and did not know your left from your right. Today you can lead."], ["colonel", P.name + ", step forward. You passed with " + pct(score) + ". Here is your diploma."], ["buddy", "We did it! We really did it! Your family is the loudest one out there. Listen to them!"], ["sergeant", "Nice hat, graduate. Enjoy it for one day. Tomorrow, field training starts, and you are mine."]];
  else if (s === "training") l = [["sergeant", "Line up! You have crawled, climbed, shot, swum and slept in the rain. Nobody quit."], ["sergeant", P.name + "! " + pct(score) + ". I have seen worse. That is a compliment."], ["doc", "I would let you patch me up any day. And I don't say that to everyone."], ["narrator", "That night, a letter lies on your bunk. Report to boot camp. Zero five hundred. Bring nothing."]];
  else l = [["narrator", "The band plays. Flags snap in the wind. The battalion marches onto the field, and you are in the first row."], ["colonel", "Ten weeks ago you were alone. Now you are a team. " + P.name + ", " + pct(score) + " on the final exam. Raise your right hand."], ["colonel", "Will you support and defend the Constitution, look after your people, and help whoever needs you?"], ["sergeant", "I don't cry. That is the wind. " + (w.sir === "cadet" ? "Soldier" : w.sir === "sir" ? "Sir" : "Ma'am") + ", it was an honor."], ["buddy", "Hey, Private " + P.name + ". Same bunk, next adventure?"]];
  go(G, "ceremony", { stage: s, l: l.map(function (x) { return [x[0], x[1]]; }) });
  return [{ hush: true }, { music: "march" }, snd("cheer", 0, 0.8)].concat(l.map(function (x) { return say(x[1], x[0]); }));
}
function ceremonyView(G) {
  var s = G.page.stage;
  return { id: "ceremony", title: "Graduation: " + STAGES[s].name, lines: [], items: G.page.l.map(function (x) { return T((x[0] === "narrator" ? "" : roleName(x[0]).split(",")[0] + ": ") + x[1]); }).concat(takeKeep(G).map(T), [B("N. Hear your " + (s === "school" ? "diploma" : "certificate"), "diploma:" + s, "n", true), B("T. Throw your hat in the air", "hat", "t"), B("Home base", "home", "b")]), back: "home" };
}
function takeKeep(G) { if (!G.page.news) G.page.news = takeNews(G).concat(["200 merits. Your rank is now " + rank(G.P) + "."]); return G.page.news; }

// ---- The Emergency Center --------------------------------------------------------------------------------------------------------
function emHome(G) {
  var P = G.P, items = [{ t: "entry", id: "find", label: "Find an emergency: type a word, like snake", submit: "find" }, B("Find it", "find")], keys = "1234567890".split("");
  if (G.page.found) { items = items.concat(G.page.found.length ? G.page.found.map(function (id, i) { return B(E.BY[id].name, "em:" + id, null, !i); }) : [T("Nothing found for " + G.page.word + ". Try another word.")]); }
  items.push(B("R. Emergency! A surprise one to solve", "random", "r", !G.page.found));
  E.CATS.forEach(function (c, i) { var n = c.list.filter(function (e) { return P.em[e.id] >= PASS; }).length; items.push(B((keys[i] ? keys[i] + ". " : "") + c.name + ": " + n + " of " + c.list.length + " practiced", "ecat:" + c.id, keys[i] || null)); });
  items.push(B("A. Know the alarms by ear", "alarms", "a"), B("E. The big emergency exam, 30 questions" + (P.exams["etest:all"] ? ", best " + pct(P.exams["etest:all"]) : ""), "exam:etest:all", "e"), B("Back", "home", "b"));
  return { id: "emergency", title: "Emergency Center", lines: ["In a real emergency, call 911, or the emergency number of your country. This game teaches. It does not take the place of a first aid class or a doctor.", "You can handle " + practiced(P) + " of " + E.LIST.length + " emergencies."], items: items, back: "home" };
}
function ecatView(G) {
  var c = E.CATS.filter(function (x) { return x.id === G.page.cat; })[0], P = G.P;
  return { id: "ecat" + c.id, title: c.name, lines: [c.about], items: c.list.map(function (e, i) { return B((i + 1) + ". " + e.name + (P.em[e.id] >= PASS ? ", practiced" : ""), "em:" + e.id, i < 9 ? String(i + 1) : null, !i); }).concat([B("T. " + examName("ecat:" + c.id) + (P.exams["ecat:" + c.id] ? ", best " + pct(P.exams["ecat:" + c.id]) : ""), "exam:ecat:" + c.id, "t"), B("Back", "emergency", "b")]), back: "emergency" };
}
function emText(e) { return { sign: "How you know: " + e.sign, steps: e.steps.map(function (s, i) { return (i + 1) + ". " + dot(s); }), never: "Never do these: " + e.never.map(low).join("; ") + "." }; }
function emView(G) {
  var e = E.BY[G.page.em], t = emText(e);
  return { id: "em" + e.id, title: e.name, lines: [], items: [T(t.sign)].concat(t.steps.map(T), [T(t.never)], e.tip ? [T("Good to know: " + e.tip)] : [], [B("P. Practice it", "sim:" + e.id, "p", true), B("R. Read it to me", "again", "r"), B("Back", "ecat:" + e.cat, "b")]), back: "ecat:" + e.cat };
}
function readEm(e) { var t = emText(e); return [say(dot(e.name) + " " + t.sign, "doc"), say(t.steps.join(" "), "doc"), say(t.never + (e.tip ? " Good to know: " + e.tip : ""), "doc")]; }
function findEm(word) {
  var w = String(word || "").toLowerCase().trim(); if (!w) return [];
  var a = E.LIST.filter(function (e) { return e.name.toLowerCase().indexOf(w) >= 0; }), b = E.LIST.filter(function (e) { return a.indexOf(e) < 0 && (e.sign + " " + e.steps.join(" ") + " " + e.tip).toLowerCase().indexOf(w) >= 0; });
  return a.concat(b).slice(0, 8).map(function (e) { return e.id; });
}
function startSim(G, id) { var e = E.BY[id]; return startQuiz(G, { kind: "sim", id: id, title: e.name, who: "doc", items: simQ(e), back: "em:" + id }, "This is a drill, not a real emergency."); }

// ---- The practice yard, your room, the store and the record ---------------------------------------------------------------------------
var YARD = [];
(function () { var seen = {}; C.ALL.forEach(function (c) { if (c.drill.k !== "forge" && !seen[c.drill.name]) { seen[c.drill.name] = 1; YARD.push(c.drill); } }); YARD.push({ k: "signal", set: "alarm", n: 7, name: "Know the alarms by ear" }); })();
var KIND = { react: "listen and react", beat: "keep the beat", aim: "aim by sound", nav: "find the way", order: "put it in order", signal: "know it by name or sound", memory: "remember" };
function yardView(G) { var P = G.P; return { id: "yard", title: "Practice yard", lines: ["Every drill in the game. For slower drills, choose Easy or No rush in Settings."], items: YARD.map(function (d, i) { return B((i + 1) + ". " + d.name + ", " + KIND[d.k] + (d.name in P.drills ? ", best " + pct(P.drills[d.name]) : ""), "yarddrill:" + i, i < 9 ? String(i + 1) : null, !i); }).concat([B("Back", "home", "b")]), back: "home" }; }
function roomView(G) {
  var P = G.P, have = D.STORE.filter(function (s) { return P.room[s[0]]; });
  return { id: "room", title: "Your room", lines: ["A bunk, a locker, a desk, and Riley's socks on the wrong side of the line."], items: [B("C. Go to the camp store, you have " + count(P.merits, "merit"), "store", "c", true)].concat(have.map(function (s) { return B(s[1], "touch:" + s[0]); }), [B("T. Talk to Riley", "riley", "t"), B("L. Lights out: hear Taps", "taps", "l"), B("Back", "home", "b")]), back: "home" };
}
function storeView(G) {
  var P = G.P;
  return { id: "store", title: "The camp store", lines: ["You have " + count(P.merits, "merit") + " to spend, and " + count(P.hints, "hint card") + ". Spending never lowers your rank."].concat(G.page.note ? [G.page.note] : []), items: D.STORE.map(function (s, i) { return B((i + 1) + ". " + s[1] + ", " + s[2] + " merits" + (P.room[s[0]] ? ", you have it" : "") + ". " + s[3], "buy:" + s[0], String(i + 1), !i); }).concat([B("Back", "room", "b")]), back: "room" };
}
function buy(G, id) {
  var P = G.P, s = D.STORE.filter(function (x) { return x[0] === id; })[0], t;
  if (P.room[id]) t = "You already have that."; else if (P.merits < s[2]) t = "You need " + (s[2] - P.merits) + " more merits.";
  else { P.merits -= s[2]; if (id === "hints") P.hints += 3; else P.room[id] = 1; dirty(G); G.page.note = "You bought: " + low(s[1]) + "."; G.pv++; return [snd("ribbon"), help(G.page.note)]; }
  G.page.note = t; G.pv++; return locked(t);
}
var RILEY = ["Did you know that a group of drill sergeants is called a headache? I made that up.", "I put my left boot on my right foot this morning. We marched in a circle.", "My grandma was blind, and she could hear a cookie jar open from two floors away. She would be a great night guard.", "Before a test I breathe in for four, hold for four, and out for four. It works. Unless you forget to breathe in.",
  "If you ever feel really low, tell me. I mean it. Or call 988. Nobody left behind, right?", "The sergeant smiled today. The whole platoon was scared.", "I read that Taps has twenty-four notes. I fall asleep at twelve.", "Want to know the secret of a perfect bed? Sleep on the floor. No, don't tell him that."];
function recordView(G) {
  var P = G.P, lines = [rank(P) + " " + P.name + (nextRank(P) ? ". Next: " + nextRank(P) : "") + ".", "Gender: " + GENDERS.filter(function (g) { return g[0] === P.gender; })[0][1] + ".", count(P.total, "merit") + " earned in all, " + P.merits + " to spend.", P.asked ? P.right + " of " + P.asked + " questions right, " + pct(P.right / P.asked) + "." : "No questions answered yet.",
    C.ALL.filter(function (c) { return coursePassed(P, c.id); }).length + " of " + C.ALL.length + " courses passed. " + practiced(P) + " of " + E.LIST.length + " emergencies practiced.", "Orders of the day: " + count(P.orders.streak, "day") + " in a row, best " + P.orders.best + "."];
  return { id: "record", title: "Service record", lines: [], items: lines.map(T).concat([B("R. Ribbons, " + Object.keys(P.ribbons).length + " of " + D.RIBBONS.length, "ribbons", "r", true)], ORDER.filter(function (s) { return P.grad[s]; }).map(function (s) { return B("Read your " + (s === "school" ? "diploma" : STAGES[s].name + " certificate"), "diploma:" + s); }),
    [{ t: "choose", label: "Your gender", options: GENDERS, value: P.gender, act: "mygender" }, B("Back", "home", "b")]), back: "home" };
}
function helpLines() {
  return ["Military School teaches you what cadets, trainees and recruits learn, and what to do in emergencies. It is a learning game. In a real emergency, call 911, or the number of your country.",
    "Tab and Shift+Tab move between the buttons. Enter or Space presses one. Most buttons also have a letter or a number, which is said first. Escape goes back.",
    "On a phone, swipe and double tap with TalkBack, or just touch.",
    "Each course has three parts: learn, drill and quiz. You pass a quiz with 70 percent. When every course of a year is passed, the exam opens. After four years comes the final exam, and graduation. Then field training opens, and after that, boot camp.",
    "In a quiz, press the number of the answer. R reads it again. H uses a hint card. In an exam there are no hints, and you hear at the end what you missed. If you leave an exam, your place is kept.",
    "In a drill, use the arrow keys and Space. R says again what to do. Escape stops. A drill counts as soon as you finish it. A better score gives more merits.",
    "Too fast? In Settings, choose Easy, or turn on No rush, which takes the clock away.",
    "Your progress saves by itself after every step. V on the home page saves right away, and tells you. Everything stays on this device. Nothing is sent anywhere.",
    "F1 is help. F2 turns the app voice on and off. F3 turns sounds on and off. F4 turns background sounds on and off.",
    "The sounds: " + (typeof MSS !== "undefined" ? Object.keys(MSS.GUIDE).map(function (k) { return MSS.GUIDE[k]; }).join("; ") : "") + ".",
    "First aid here follows the 2024 first aid advice and the 2025 CPR and choking advice of the American Heart Association and the Red Cross. Advice changes, so take a real class too. The Red Cross and the Heart Association have them.",
    "Military School " + VERSION + ". Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software, GNU AGPL version 3 or later. This game is not made by, or connected to, any armed force."];
}
function settingsView(G) {
  var S = G.S, pl = G.plat, ck = function (label, k) { return { t: "check", label: label, value: S[k], act: "set:" + k }; }, items = [
    { t: "choose", label: "How hard", options: Object.keys(LEVELS).map(function (k) { return [k, LEVELS[k]]; }), value: S.level, act: "level" },
    ck("No rush: take the clock out of every drill", "noRush"), ck("Open every course now, to explore or to teach", "open"),
    ck("The teachers and the narrator speak", "voicesOn"),
    { t: "choose", label: "Whose voice", options: (pl.piper ? [["piper", "AI voices (Piper), one for each person. Each downloads the first time, about 60 MB."]] : []).concat([["reader", "Your screen reader's voice"], ["system", pl.name === "android" ? "The phone's voices" : "The computer's voices"]]), value: S.voiceKind === "piper" && !pl.piper ? "system" : S.voiceKind, act: "voicekind" }];
  if (pl.piperMissing) items.push(T("The natural AI voices (Piper) are not installed, so your computer's voices are used. Run the Linux installer again to add them."));
  D.ROLES.forEach(function (r) {
    if (pl.piper) items.push({ t: "choose", label: r.name + ": voice", options: D.PIPER_VOICES, value: S.voices[r.id], act: "voice:" + r.id });
    else if (pl.phoneVoices && pl.phoneVoices.length) items.push({ t: "choose", label: r.name + ": voice", options: [["", "The phone's own voice"]].concat(pl.phoneVoices), value: S.phoneVoices[r.id] || "", act: "phonevoice:" + r.id });
  });
  items.push({ t: "choose", label: "How fast they talk", options: [["0.85", "Slow"], ["1", "Normal"], ["1.15", "Fast"], ["1.3", "Very fast"], ["1.6", "Fastest"]], value: String(S.voiceRate), act: "setn:voiceRate" },
    ck("Sound effects", "sounds"), { t: "choose", label: "Sound volume", options: [["50", "Quiet"], ["70", "Medium"], ["85", "Loud"], ["100", "Loudest"]], value: String(S.volume), act: "setn:volume" },
    ck("Background sounds: wind, rain, crickets", "ambience"), { t: "choose", label: "Background volume", options: [["20", "Quiet"], ["40", "Medium"], ["60", "Loud"]], value: String(S.ambVolume), act: "setn:ambVolume" },
    ck("Bugle calls and marches", "music"), ck("App voice reads short messages and menus (turn off if your screen reader does)", "speech"));
  if (pl.speakMenusOption) items.push(ck("Read buttons aloud as I move", "speakMenus"));
  items.push(ck("Show the pictures", "pictures"), ck("Large text", "large"), ck("High contrast", "contrast"), B("Back", G.P ? "home" : "signinpage", null, true));
  return { id: "settings", title: "Settings", lines: ["Changes are saved by themselves."], items: items, back: G.P ? "home" : "signinpage" };
}

// ---- What a button does -----------------------------------------------------------------------------------------------------------------
function act(G, a, value, values) {
  var i = a.indexOf(":"), cmd = i < 0 ? a : a.slice(0, i), arg = i < 0 ? "" : a.slice(i + 1), P = G.P, S = G.S; values = values || {};
  switch (cmd) {
    case "signinpage": return signin(G);
    case "signout": dirty(G); G.store.current = null; return signin(G, "Signed out. Your progress is saved.");
    case "signin": { var x = G.store.players[arg]; if (!x) return signin(G); if (x.pin) { go(G, "pin", { who: arg }); return [{ hush: true }, help("Type your PIN, " + x.name + ".")]; } return signedIn(G, x); }
    case "pinok": { var y = G.store.players[G.page.who]; if (!y) return signin(G); if (hash(y.id + String(values.pin || "").trim()) === y.pin) return signedIn(G, y); go(G, "pin", { who: y.id, note: "That PIN is not right. Try again." }); return locked("That PIN is not right. Try again."); }
    case "newplayer": go(G, "newplayer", { gender: "none" }); return [{ hush: true }, help("New cadet. Type your name.")];
    case "gender": G.page.gender = value; return [];
    case "mygender": if (WORDS[value]) { P.gender = value; dirty(G); } return [];
    case "create": {
      var nm = String(values.name || "").trim().slice(0, 30), bad = !nm ? "Please type your name first." : Object.keys(G.store.players).some(function (k) { return G.store.players[k].name.toLowerCase() === nm.toLowerCase(); }) ? "There is already a cadet with that name. Choose another." : "";
      if (bad) { go(G, "newplayer", { gender: G.page.gender, note: bad }); return locked(bad); }
      var np = newPlayer(nm, String(values.pin || "").trim(), G.page.gender); G.store.players[np.id] = np; G.P = np; G.store.current = np.id; dirty(G);
      return home(G, "Welcome, " + nm + "!").slice(0, 2).concat([snd("whistle")], hello(G)); }
    case "removeplayers": go(G, "remove"); return [help("Remove a cadet.")];
    case "askremove": go(G, "askremove", { who: arg }); return [help("Are you sure? This cannot be undone.")];
    case "doremove": { var z = G.store.players[G.page.who]; if (z && z.pin && hash(z.id + String(values.pin || "").trim()) !== z.pin) { go(G, "askremove", { who: z.id, note: "That PIN is not right." }); return locked("That PIN is not right."); } if (z) delete G.store.players[z.id]; if (z && G.store.current === z.id) G.store.current = null; G.dirty = true; return signin(G, z ? z.name + " was removed." : ""); }
    case "quit": G.dirty = true; return [{ quit: true }];
    case "help": go(G, "help"); return [{ hush: true }, help("Help. Escape goes back.")];
    case "settings": go(G, "settings"); return [{ hush: true }, help("Settings. Changes are saved by themselves.")];
    case "level": if (LEVELS[value]) S.level = value; G.dirty = true; return [];
    case "set": if (typeof S[arg] === "boolean") S[arg] = !!value; G.dirty = true; return arg === "speech" && !value ? [{ hush: true }] : arg === "voicesOn" && !value ? [{ hush: true }] : arg === "voicesOn" ? [say("Welcome to Military School.")] : arg === "ambience" && !value ? [{ amb: null }] : [];
    case "setn": S[arg] = +value; G.dirty = true; return arg === "volume" ? [snd("whistle")] : arg === "voiceRate" ? [{ hush: true }, say("This is how fast I talk now.")] : [];
    case "voicekind": S.voiceKind = value; G.dirty = true; return [{ hush: true }, say("This is how the teachers sound now.", "colonel")];
    case "voice": S.voices[arg] = value; G.dirty = true; return [{ hush: true }, say("Hello, cadet. This is my voice.", arg)];
    case "phonevoice": S.phoneVoices[arg] = value; G.dirty = true; return [{ hush: true }, say("Hello, cadet. This is my voice.", arg)];
  }
  if (!P) return signin(G);
  switch (cmd) {
    case "home": return home(G);
    case "save": dirty(G); return [snd("good"), help("Saved. " + P.name + ", your progress is safe.")];
    case "stage": if (!stageOpen(G, arg)) return locked("That is locked. Graduate from " + STAGES[ORDER[ORDER.indexOf(arg) - 1]].name + " first."); go(G, "stage", { stage: arg }); return [{ hush: true }, say(STAGES[arg].name + ".")];
    case "part": { var p = partById(arg); if (!partOpen(G, p)) return locked("That is locked. Pass the exam before it first."); go(G, "part", { part: arg }); return [{ hush: true }, say(dot(p.name) + " " + p.about)]; }
    case "course": return openCourse(G, arg);
    case "learn": { var r = rec(P, arg); return openLesson(G, arg, r.read ? 0 : Math.min(r.step, C.BY[arg].learn.length - 1)); }
    case "next": { if (G.page.id !== "lesson") return []; var c = C.BY[G.page.course], n = G.page.step + 1; if (n < c.learn.length) return openLesson(G, c.id, n);
      var rr = rec(P, c.id), ev = []; if (!rr.read) { rr.read = true; merit(G, 10); ev = ribbon(G, "first"); } rr.step = 0; go(G, "course", { course: c.id }); return [{ hush: true }, snd("good"), say("Lessons done. Next is the drill: " + dot(c.drill.name))].concat(ev); }
    case "before": return G.page.id === "lesson" && G.page.step ? openLesson(G, G.page.course, G.page.step - 1) : [];
    case "again": return [{ hush: true }].concat(G.page.id === "lesson" ? readLesson(G) : G.page.id === "em" ? readEm(E.BY[G.page.em]) : G.page.id === "quiz" ? readQ(G) : []);
    case "drill": { var dc = C.BY[arg]; if (!partOpen(G, partById(dc.part))) return locked("That is locked."); return startDrill(G, dc.drill, { course: arg }); }
    case "quiz": { var qc = C.BY[arg]; if (!partOpen(G, partById(qc.part))) return locked("That is locked."); return startQuiz(G, { kind: "course", id: arg, title: qc.name + " quiz", who: qc.who, items: rng.shuffle(courseQ(qc)), back: "course:" + arg }, "Quiz time. " + qc.quiz.length + " questions."); }
    case "exam": return startExam(G, arg);
    case "resume": if (P.parked && !(P.session && P.session.exam)) { P.session = P.parked; P.parked = null; } if (!P.session) return home(G); go(G, "quiz", { n: P.session.i }); return [{ hush: true }, say("Back to " + low(P.session.title) + ".", P.session.who)].concat(readQ(G));
    case "answer": return G.page.id === "quiz" && P.session ? answer(G, +arg) : [];
    case "hint": { var q = P.session; if (G.page.id !== "quiz" || q.exam || q.gone.length) return []; if (P.hints < 1) return locked("You have no hint cards. The camp store sells them."); P.hints--; var it = q.items[q.i], w = it.o.map(function (_, k) { return k; }).filter(function (k) { return k !== it.r; }); q.gone.push(rng.pick(w)); dirty(G); G.pv++; return [{ hush: true }, snd("page"), say("One wrong answer is gone.", q.who)].concat(readQ(G)); }
    case "leave": { var b = P.session ? P.session.back : "home", kept = P.session && P.session.exam; if (!kept) P.session = null; dirty(G); return act(G, b).concat(kept ? [say("Your place in the exam is kept.")] : []); }
    case "review": G.page2 = G.page; go(G, "review"); return [{ hush: true }, say((G.missed || []).slice(0, 5).map(function (m) { return m.q + " The answer: " + dot(m.a); }).join(" "))];
    case "unreview": G.page = G.page2 || { id: "home" }; G.pv++; return [{ hush: true }];
    case "k": return G.live ? liveKey(G, arg) : [];
    case "forgego": { if (!P.forge) return openForge(G); return startDrill(G, FORGE[P.forge.i].d, { forge: true, course: "w9" }); }
    case "diploma": if (!P.grad[arg]) return []; go(G, "result", { title: STAGES[arg].name + (arg === "school" ? " diploma" : " certificate"), lines: [diploma(G, arg)], ok: true, next: stepButton(G), back: "stage:" + arg, missed: 0, news: [] }); return [{ hush: true }, snd("fanfare"), say(diploma(G, arg), "colonel")];
    case "hat": return [snd("swing"), snd("cheer")];
    case "emergency": go(G, "emergency"); return [{ hush: true }, { amb: null }, say("Emergency Center. Doc Morgan here. Find an emergency, choose a group, or press R for a surprise.", "doc")];
    case "find": { var word = String(values.find || "").trim(), f = findEm(word); go(G, "emergency", { found: f, word: word }); return [{ hush: true }, help(f.length ? count(f.length, "emergency", "emergencies") + " found. " + E.BY[f[0]].name + "." : "Nothing found.")]; }
    case "ecat": go(G, "ecat", { cat: arg }); return [{ hush: true }, say(dot(E.CATS.filter(function (c) { return c.id === arg; })[0].name) + " " + E.CATS.filter(function (c) { return c.id === arg; })[0].about, "doc")];
    case "em": go(G, "em", { em: arg }); return [{ hush: true }].concat(readEm(E.BY[arg]));
    case "sim": return startSim(G, arg);
    case "random": { var l = E.LIST.filter(function (e) { return e.cat !== "ready" && !(P.em[e.id] >= PASS); }); var e = rng.pick(l.length ? l : E.LIST), se = startSim(G, e.id); se.splice(1, 0, snd("heartbeat")); return se; }
    case "alarms": return startDrill(G, YARD[YARD.length - 1], { yard: YARD.length - 1, back: "emergency" });
    case "orders": { var qs = mix(allQ(function (c) { return partOpen(G, partById(c.part)); }), 4).concat(mix(E.LIST, 4).map(emQ)); return startQuiz(G, { kind: "orders", title: "Orders of the day", who: "sergeant", items: rng.shuffle(qs), back: "home" }, "Orders of the day. Eight questions. Go!"); }
    case "yard": go(G, "yard"); return [{ hush: true }, say("The practice yard.")];
    case "yarddrill": return startDrill(G, YARD[+arg], { yard: +arg });
    case "room": go(G, "room"); return [{ hush: true }, { amb: "amb_night", level: 0.4 }, say("Your room.")];
    case "store": go(G, "store"); return [{ hush: true }, say("The camp store. You have " + count(P.merits, "merit") + ".")];
    case "buy": return buy(G, arg);
    case "touch": { var s = D.STORE.filter(function (x) { return x[0] === arg; })[0]; return [{ hush: true }].concat(arg === "radio" ? [{ music: "march" }] : [], [say(s[3])]); }
    case "riley": return [{ hush: true }, say(rng.pick(RILEY), "buddy")];
    case "taps": return [{ hush: true }, { music: "taps" }, help("Lights out.")];
    case "record": go(G, "record"); return [{ hush: true }, say("Service record. " + rank(P) + " " + P.name + ".")];
    case "ribbons": go(G, "ribbons"); return [{ hush: true }, say("You have " + count(Object.keys(P.ribbons).length, "ribbon") + ".")];
  }
  return [];
}
function signedIn(G, p) { G.P = p; G.store.current = p.id; dirty(G); return home(G, "Welcome back, " + p.name + "."); }
function key(G, k) {
  var S = G.S;
  if (k === "f1") { if (G.live) return liveKey(G, "r"); if (G.page.id === "quiz" && G.P && !G.P.session.exam) G.P.session = null; return act(G, "help"); }
  if (k === "f2") { S.speech = !S.speech; G.dirty = true; return [{ say: S.speech ? "App voice on." : "App voice off.", who: "help", urgent: true, force: true }]; }
  if (k === "f3") { S.sounds = !S.sounds; G.dirty = true; return [help(S.sounds ? "Sounds on." : "Sounds off.")]; }
  if (k === "f4") { S.ambience = !S.ambience; G.dirty = true; return [help(S.ambience ? "Background sounds on." : "Background sounds off."), S.ambience ? { amb: "amb_field", level: 0.6 } : { amb: null }]; }
  if (G.live) return liveKey(G, k);
  var v = view2(G);
  if (k === "escape") return v.back ? act(G, v.back) : null;
  for (var i = 0; i < v.items.length; i++) { var it = v.items[i]; if (it.t === "button" && it.key === k) return act(G, it.act); }
  return null;
}

// ---- The picture: what draw.js shows. Everything in it is also spoken. ----------------------------------------------------------------------
function scene(G, v) {
  var P = G.P, p = G.page, L = G.live, s = { place: "gate", gender: P ? P.gender : "none", rank: P ? rank(P) : "", ribbons: P ? Object.keys(P.ribbons).length : 0, stage: P ? (P.grad.boot ? 3 : P.grad.training ? 2 : P.grad.school ? 1 : 0) : 0, who: "" };
  if (["signin", "home"].indexOf(p.id) >= 0) return s;
  if (p.id === "lesson") { var c = C.BY[p.course]; s.place = c.stage === "school" ? "class" : "field"; s.who = c.who; s.text = c.learn[p.step][0]; return s; }
  if (p.id === "quiz") { var q = P.session; s.place = "class"; s.who = q.who; s.bar = q.i / q.items.length; s.text = "Question " + (q.i + 1); return s; }
  if (p.id === "ceremony") { s.place = "stage"; return s; }
  if (p.id === "room" || p.id === "store") { s.place = "room"; s.have = Object.keys(P.room); return s; }
  if (p.id === "forge") { s.place = "night"; s.who = "sergeant"; return s; }
  if (p.id === "result") { s.place = p.big && p.ok ? "stage" : "field"; s.who = p.who; return s; }
  if (!L) return null;
  s.place = L.d.set === "watch" ? "night" : "field"; s.live = { kind: L.kind, last: L.last || "", intro: L.phase === "intro" };
  var V = s.live;
  if (L.kind === "beat") { V.beat = L.noRush ? 0 : ((L.bt || 0) / L.iv) % 1; V.done = L.hits; V.n = L.n; V.count = L.noRush ? 0 : Math.max(0, 4 - Math.floor((L.bt || 0) / L.iv)); V.side = L.d.alt ? beatSide(L, L.noRush ? L.done : Math.max(0, L.next - 4)) : 0; V.word = L.d.word; }
  if (L.kind === "react") { V.cue = L.phase === "intro" ? "" : L.cue; V.done = Math.max(0, L.i); V.n = L.q.length; }
  if (L.kind === "aim") { V.target = L.target; V.pos = L.pos; V.done = L.i; V.n = L.n; }
  if (L.kind === "nav") { V.h = L.h; V.cue = L.d.legs[L.i] ? L.d.legs[L.i].t : ""; V.done = L.i; V.n = L.d.legs.length; V.walked = L.walked * 100; }
  if (L.kind === "memory") { V.cue = L.phase === "listen" ? (L.moves || []).join("  ") : L.phase === "go" ? "Your turn: " + L.k + " of " + L.len : ""; V.done = L.good; V.n = L.rounds; }
  return s;
}
return { VERSION: VERSION, NAME: NAME, ROLES: D.ROLES, PIPER_VOICES: D.PIPER_VOICES, YARD: YARD, FORGE: FORGE, newGame: newGame, start: start, view: view, act: act, key: key, tick: tick, coursePassed: coursePassed, nextStep: nextStep, rank: rank, instr: instr };
})();
if (typeof module !== "undefined") module.exports = MS;
