// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School: what the drills ask for: commands, signals, sounds, ribbons, the store and the characters.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var MSD = (function () {
var ROLES = [
  { id: "narrator", name: "The narrator", voice: "en_US-ryan-high", pitch: 1, rate: 1 },
  { id: "colonel", name: "Colonel Whitaker, who runs the school", voice: "en_US-kristin-medium", pitch: 0.95, rate: 1 },
  { id: "sergeant", name: "Drill Sergeant Briggs", voice: "en_US-joe-medium", pitch: 0.8, rate: 1.1 },
  { id: "doc", name: "Doc Morgan, the medic", voice: "en_US-amy-medium", pitch: 1.05, rate: 1 },
  { id: "buddy", name: "Riley Park, your roommate and battle buddy", voice: "en_US-hfc_female-medium", pitch: 1.2, rate: 1.05 }
];
var PIPER_VOICES = [["en_US-ryan-high", "Ryan, United States"], ["en_US-kristin-medium", "Kristin, United States"], ["en_US-joe-medium", "Joe, United States"], ["en_US-amy-medium", "Amy, United States"],
  ["en_US-hfc_female-medium", "Faith, United States"], ["en_US-hfc_male-medium", "Hal, United States"], ["en_US-lessac-medium", "Lessac, United States"], ["en_US-norman-medium", "Norman, United States"],
  ["en_US-john-medium", "John, United States"], ["en_GB-alan-medium", "Alan, England"], ["en_GB-cori-high", "Cori, England"], ["en_GB-northern_english_male-medium", "Northern English man"]];

// Command drills. keys: what each key does. cues: [key, what is said, sound, words for the picture]
var REACT = {
  facing: { who: "sergeant", keys: { up: "Attention", left: "Left face", right: "Right face", down: "About face", space: "Salute" },
    cues: [["up", "Platoon, attention!"], ["left", "Left, face!"], ["right", "Right, face!"], ["down", "About, face!"], ["space", "Present, arms!"]] },
  parade: { who: "sergeant", keys: { up: "Attention", left: "Left face", right: "Eyes right", down: "Parade rest", space: "Salute" },
    cues: [["up", "Battalion, attention!"], ["right", "Eyes, right!"], ["down", "Parade, rest!"], ["space", "Present, arms!"], ["left", "Left, face!"]] },
  courtesy: { who: "narrator", keys: { up: "Salute", down: "No salute, just greet them", space: "Call the room to attention" },
    cues: [["up", "A captain walks toward you, outdoors."], ["down", "A sergeant says good morning, outdoors."], ["space", "A major walks into the classroom. You notice first."], ["up", "You pass a lieutenant on the sidewalk."], ["down", "You pass a colonel in a hallway, indoors."],
      ["up", "The flag goes up outdoors, and you are in uniform."], ["down", "A staff sergeant holds the door for you."], ["up", "You report to the commander in her office."], ["down", "Your neighbor, a baker, waves at you."], ["space", "The general steps into your barracks room. Nobody else saw."]] },
  tactics: { who: "colonel", keys: { up: "Move forward", down: "Take cover", left: "Go around", space: "Report it" },
    cues: [["down", "Shots! They are hitting right next to you."], ["left", "A sign says: danger, mines, straight ahead."], ["up", "Your scout waves. The way is clear, and the team is ready."], ["space", "You are hidden, and hear ten trucks moving at night."], ["down", "The whistle of a shell, coming down close."],
      ["left", "The bridge ahead is broken. The map shows another one, to the side."], ["space", "You found the enemy's camp, and nobody knows that you are there."], ["up", "The smoke is thick, the plan says go, and your team is with you."], ["left", "A deep swamp is in your path. There is dry ground beside it."]] },
  cyber: { who: "buddy", keys: { left: "Safe", right: "It is a trick" },
    cues: [["right", "An email says: your account closes in ten minutes, click here."], ["left", "You type your bank's address yourself, and sign in."], ["right", "A caller says he is from the computer company, and wants your password."], ["right", "You won a phone! Just pay the postage with a gift card."], ["left", "Your phone's own settings offer an update."],
      ["right", "A text from your boss, with a new number, asks for gift cards."], ["left", "Your password manager fills in a long password."], ["right", "A free game wants to turn off your virus protection."], ["left", "You ask your friend by voice if she really sent that link."], ["right", "A stranger asks which day your unit leaves."]] },
  obstacle: { who: "sergeant", keys: { up: "Climb", down: "Crawl", left: "Duck left", right: "Duck right", space: "Jump" },
    cues: [["up", "Wall!", "climb"], ["down", "Wire!", "wire"], ["space", "Ditch!", "splash"], ["left", "Log from the right, go left!", "swing"], ["right", "Log from the left, go right!", "swing"], ["up", "Rope!", "climb"], ["space", "Hurdle!", "swing"], ["down", "Tunnel!", "wire"]] },
  hands: { who: "buddy", keys: { up: "Halt", space: "Freeze", down: "Get down", right: "Double time", left: "Rally" },
    cues: [["up", "An open hand goes straight up."], ["space", "A closed fist goes straight up, and stays there."], ["down", "An arm to the side, palm down, sinks slowly."], ["right", "A fist pumps up and down, fast."], ["left", "A finger points up, and draws a big circle."]] },
  tower: { who: "sergeant", keys: { up: "Step down the wall", down: "Lean back", left: "Move left", right: "Move right", space: "Brake" },
    cues: [["down", "Lean back! Make an L!"], ["up", "Walk down! Small steps!"], ["space", "Too fast! Brake!"], ["left", "Rock on your right side. Move left!"], ["right", "Rock on your left side. Move right!"], ["up", "Good! Keep walking!"], ["space", "Stop there! Brake!"]] },
  watch: { who: "narrator", mix: true, keys: { space: "Halt! Who goes there?", down: "All is well" },
    cues: [["down", "", "frogsound", "Frogs sing"], ["down", "", "windsound", "Wind in the trees"], ["down", "", "owl", "An owl"], ["down", "", "rain", "Rain"], ["down", "", "truck", "A truck, far off on the road"],
      ["space", "", "twig", "A twig snaps, close by"], ["space", "", "footsteps", "Boots come closer"], ["space", "", "zipper", "A zipper"], ["space", "", "cough", "Somebody coughs"], ["space", "", "whisper", "Whispering"]] }
};

// Quizzes by sound or by name. [question, answer, sound, group]
var SIGNAL = {
  phonetic: { ask: "Which word stands for the letter", rows: ("A Alfa,B Bravo,C Charlie,D Delta,E Echo,F Foxtrot,G Golf,H Hotel,I India,J Juliett,K Kilo,L Lima,M Mike,N November,O Oscar,P Papa,Q Quebec,R Romeo,S Sierra,T Tango,U Uniform,V Victor,W Whiskey,X X-ray,Y Yankee,Z Zulu").split(",").map(function (x) { return [x[0], x.slice(2)]; }) },
  rank: { ask: "Who wears", tail: "in the Army", rows: [["one gold bar", "A second lieutenant"], ["one silver bar", "A first lieutenant"], ["two silver bars", "A captain"], ["a gold oak leaf", "A major"], ["a silver oak leaf", "A lieutenant colonel"], ["an eagle", "A colonel"], ["one star", "A brigadier general"], ["four stars", "A general"], ["two stripes", "A corporal"], ["three stripes", "A sergeant"]] },
  branch: { ask: "Which branch is it?", rows: [["Its people are sailors.", "The Navy"], ["Its motto is Semper Paratus, always ready.", "The Coast Guard"], ["It began on June 14, 1775, and fights on land.", "The Army"], ["Its motto is Semper Fidelis.", "The Marine Corps"], ["It takes care of satellites.", "The Space Force"], ["It began in 1947, and flies.", "The Air Force"], ["Its people are Guardians.", "The Space Force"], ["It rescues people from sinking boats.", "The Coast Guard"], ["Its people are called soldiers.", "The Army"]] },
  morse: { ask: "Listen. Which letter is it?", sound: true, rows: [["E", "morse_E", "one dot"], ["T", "morse_T", "one dash"], ["A", "morse_A", "dot dash"], ["N", "morse_N", "dash dot"], ["I", "morse_I", "dot dot"], ["M", "morse_M", "dash dash"], ["S", "morse_S", "dot dot dot"], ["O", "morse_O", "dash dash dash"], ["R", "morse_R", "dot dash dot"], ["K", "morse_K", "dash dot dash"], ["D", "morse_D", "dash dot dot"], ["U", "morse_U", "dot dot dash"], ["S O S, help!", "morse_SOS", "dot dot dot, dash dash dash, dot dot dot"]] },
  bugle: { ask: "Listen. What is it?", sound: true, rows: [["First Call, get ready", "firstcall", "a quick, bright bugle"], ["Taps, lights out", "taps", "a slow, sad bugle"], ["Charge", "charge", "a short bugle call that jumps up"], ["A marching drum", "cadence", "drums, in step"], ["A ship's bell", "shipbell", "two pairs of bell strokes"], ["A whistle: a drill begins", "whistle", "one long, shrill whistle"], ["A graduation march", "march", "a whole band"]] },
  weather: { ask: "Listen. What do you hear?", sound: true, rows: [["Thunder", "thunder", "a crack, then a long low roll"], ["Rain", "rain", "steady, soft tapping"], ["Strong wind", "windsound", "a howl that rises and falls"], ["Hail", "hail", "hard, sharp knocks"], ["A tornado", "tornado", "a deep roar, like a train"], ["A wildfire", "fire", "crackling and snapping"], ["Running water", "river", "bubbling"]] },
  alarm: { ask: "Listen. What is it?", sound: true, rows: [["A smoke alarm: get out", "smoke", "three long beeps, and a pause"], ["A carbon monoxide alarm: get to fresh air", "co", "four quick beeps, and a long pause"], ["A tornado siren: take cover", "siren", "a tone that climbs, stays, and falls"], ["A railroad crossing: stop, a train is coming", "crossing", "two bells, back and forth"], ["A truck backing up: stay clear", "backup", "one slow beep after another"], ["A gas leak: leave, touch no switch", "gashiss", "a steady hiss"], ["Breaking glass: be careful", "glassbreak", "a crash, then tinkling"]] }
};

// Actions that never help, for the emergency simulator.
var USELESS = ["Wait, and do nothing", "Film it with your phone", "Argue about whose fault it is", "Post about it online first", "Make a joke, and walk away", "Finish your lunch first", "Look for somebody to blame"];

var RIBBONS = [
  ["first", "First Step", "finish your first lesson"], ["perfect", "Perfect Score", "get every answer right in a quiz"], ["honor", "Honor Ribbon", "pass Honor and the core values"],
  ["year1", "First Year Ribbon", "pass the first year exam"], ["year2", "Second Year Ribbon", "pass the second year exam"], ["year3", "Third Year Ribbon", "pass the third year exam"], ["diploma", "Diploma", "graduate from Military School"],
  ["cpr", "Lifesaver Ribbon", "do the CPR drill with 80 percent or better"], ["marksman", "Marksman Badge", "score 60 percent on a rifle range"], ["expert", "Expert Badge", "score 90 percent on a rifle range"], ["navigator", "Navigator Ribbon", "finish a compass course with no mistake"],
  ["drillstar", "Drill Star", "get every command right in a command drill"], ["morse", "Signal Ribbon", "get every Morse code letter right"], ["guard", "Night Owl", "get every sound right on night watch"], ["memory", "Steel Trap", "finish a memory drill with no mistake"],
  ["field", "Field Training Badge", "finish military training"], ["forge", "The Forge", "come through the Forge"], ["boot", "Boot Camp Ribbon", "graduate from boot camp"],
  ["ready1", "Ready Ribbon", "practice 10 different emergencies"], ["ready2", "Ready for Anything", "practice 50 different emergencies"], ["ready3", "Guardian of the Town", "practice every emergency in the guide"], ["emexam", "Emergency Ready Certificate", "pass the big emergency exam"],
  ["streak3", "Three Days Strong", "do the orders of the day 3 days in a row"], ["streak7", "One Week Strong", "do the orders of the day 7 days in a row"], ["alarm", "Good Ears", "know every alarm by its sound"]
];
var STORE = [
  ["hints", "Three hint cards", 30, "Each one takes a wrong answer away in a quiz."], ["blanket", "A warm wool blanket", 40, "Not regulation. The sergeant pretends not to notice."], ["photo", "A photo frame for home", 40, "It talks. Press it, and your family says hello."],
  ["plant", "A small cactus named Private Spike", 50, "He stands at attention all day."], ["radio", "An old field radio", 80, "It only gets one station, and that station plays marches."], ["trophy", "A shelf for your ribbons", 100, "You can feel every ribbon with your fingers."],
  ["boots", "Boots like mirrors", 120, "So shiny that the sergeant fixed his hat in them."], ["dog", "A visit from Sergeant Biscuit, the unit's dog", 200, "He outranks you. Salute, then scratch his ears."]
];
// Ranks: while in school, by exams passed; after boot camp, by merits.
var SCHOOL_RANKS = ["New Cadet", "Cadet Corporal", "Cadet Sergeant", "Cadet Officer"];
var SOLDIER_RANKS = [[0, "Private"], [1500, "Private First Class"], [1800, "Specialist"], [2200, "Corporal"], [2700, "Sergeant"], [3300, "Staff Sergeant"], [4000, "Sergeant First Class"], [5000, "First Sergeant"], [6500, "Sergeant Major"]];
return { ROLES: ROLES, PIPER_VOICES: PIPER_VOICES, REACT: REACT, SIGNAL: SIGNAL, USELESS: USELESS, RIBBONS: RIBBONS, STORE: STORE, SCHOOL_RANKS: SCHOOL_RANKS, SOLDIER_RANKS: SOLDIER_RANKS };
})();
if (typeof module !== "undefined") module.exports = MSD;
