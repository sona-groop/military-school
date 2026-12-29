// SPDX-License-Identifier: AGPL-3.0-or-later
// Military School: the Emergency Center. What to do, step by step, and what never to do.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Each one: e(id, name, how you know, [steps in order], [never do these], a tip).
// The first aid follows the 2024 first aid and 2025 CPR and choking advice of the American Heart
// Association and the American Red Cross; the rest follows Ready.gov, the CDC and the National
// Weather Service. It is for learning, and does not take the place of a certified class.
"use strict";
var MSE = (function () {
var CATS = [], LIST = [], BY = {}, cur = null;
function cat(id, name, about) { cur = { id: id, name: name, about: about, list: [] }; CATS.push(cur); }
function e(id, name, sign, steps, never, tip) { var x = { id: id, name: name, sign: sign, steps: steps, never: never, tip: tip || "", cat: cur.id }; cur.list.push(x); LIST.push(x); BY[id] = x; }

cat("breath", "Heart and breathing", "The emergencies where seconds count.");
e("cpr", "Someone collapsed and is not breathing", "They do not answer when you tap and shout, and they are not breathing, or only gasping.",
  ["Check that the place is safe, then tap their shoulder and shout", "Call 911 on speaker, and send someone for an A E D, the heart shock machine", "Lay them flat on their back, and put the heel of one hand on the middle of the chest, with your other hand on top", "Push hard and fast, at least 2 inches deep, 100 to 120 times a minute, and let the chest come all the way back up", "If you are trained, give 2 breaths after every 30 pushes. If not, just keep pushing", "When the A E D comes, turn it on and do what it says", "Keep going until they wake up, or help takes over"],
  ["Wait to see if they wake up by themselves", "Stop pushing because you hear a rib crack", "Give them a drink of water"],
  "An A E D talks. It tells you every step out loud, so you can use one without seeing the screen. Feel for the lid or the big button, then feel for the two sticky pads.");
e("childcpr", "A baby or child is not breathing", "They do not answer, and they are not breathing, or only gasping.",
  ["Tap and shout their name. For a baby, tap the bottom of the foot", "Shout for help, and put 911 on speaker", "If you are all alone with no phone, give 2 minutes of CPR first, then go and call", "Push on the middle of the chest, about 2 inches deep for a child and about 1 and a half inches for a baby, 100 to 120 times a minute", "For a baby, use the heel of one hand, or two thumbs with your hands around the chest", "Give 2 gentle breaths after every 30 pushes", "Use an A E D as soon as one comes, with child pads if it has them"],
  ["Shake the baby to wake it up", "Push with only two fingertips", "Put the child in a cold bath"],
  "Breathing matters even more for children than for adults. That is why the breaths count so much.");
e("choking", "An adult or child is choking", "They cannot talk, cough or breathe, and may hold their throat.",
  ["Ask, are you choking? If they can cough hard, let them cough", "Tell someone to call 911", "Bend them forward and give 5 firm back blows between the shoulder blades, with the heel of your hand", "Then stand behind them and give 5 belly thrusts: a fist just above the belly button, pull in and up", "Keep switching, 5 back blows and 5 belly thrusts, until it comes out", "If they pass out, lay them down, call 911, and start CPR"],
  ["Reach into the throat for something you cannot see", "Give them water to wash it down", "Leave them alone in the bathroom"],
  "For someone who is very pregnant, or too big to reach around, give chest thrusts instead of belly thrusts.");
e("babychoke", "A baby is choking", "A baby under one year old cannot cry, cough or breathe.",
  ["Shout for someone to call 911", "Lay the baby face down along your arm, head lower than the chest, and hold the jaw", "Give 5 back blows between the shoulder blades", "Turn the baby face up, and give 5 chest thrusts with the heel of one hand", "Keep switching until it comes out", "If the baby goes limp, start CPR"],
  ["Give a baby belly thrusts", "Hold the baby upside down by the feet", "Sweep your finger around in the mouth"]);
e("selfchoke", "You are choking, all alone", "You cannot breathe or talk, and nobody is there.",
  ["Call 911 and leave the line open, even if you cannot talk", "Make a fist above your belly button and thrust in and up, hard", "Or push your belly hard over the back of a chair or a counter edge", "Keep going until it comes out", "See a doctor afterward"],
  ["Lie down and wait", "Drink water", "Go to a room where nobody will find you"],
  "On many phones you can call for help without looking, for example by pressing the side button several times. Learn how yours works today.");
e("heart", "Heart attack", "Chest pain or pressure, pain in the arm, back or jaw, sweating, or trouble breathing. Women more often feel sick, tired, or short of breath.",
  ["Call 911 right away", "Have them sit down and rest", "Loosen tight clothes", "If they are awake, not allergic, and can take aspirin, the 911 operator may tell them to chew one", "Send someone for an A E D", "Be ready to start CPR"],
  ["Drive yourself to the hospital", "Wait a few hours to see if it goes away", "Have them walk it off"]);
e("stroke", "Stroke", "Think B E F A S T. Balance is lost, Eyes lose sight, the Face droops, an Arm is weak, Speech is strange. The T is for Time.",
  ["Call 911 at the first sign, even if it goes away", "Write down the time they were last well", "Help them lie down safely, on their side if they throw up", "Stay with them and keep them calm", "Be ready to start CPR"],
  ["Give them aspirin", "Give them food or a drink", "Let them sleep it off"],
  "You can check by listening. Ask them to repeat a simple sentence. If the words are slurred or mixed up, call 911. Ask them to squeeze both your hands, and feel if one is weak.");
e("asthma", "Asthma attack", "Wheezing, coughing, a tight chest, and trouble getting words out.",
  ["Help them sit up straight", "Help them use their quick relief inhaler, with a spacer if they have one", "Keep them calm, and tell them to breathe slowly", "Call 911 if they are not better after the inhaler, cannot talk, or their lips turn blue or gray", "Repeat the inhaler as their plan says, while you wait"],
  ["Make them lie down flat", "Have them breathe into a paper bag", "Leave them by themselves"]);
e("allergy", "Severe allergic reaction", "Swelling of the face or throat, hives, trouble breathing, throwing up or feeling faint, often after food, a sting or medicine.",
  ["Use an epinephrine pen on the outside of the thigh right away. It works through clothes", "Call 911", "Have them lie down with legs raised. If breathing is hard, let them sit up", "If they are not better in 5 to 10 minutes, use a second pen", "Go to the hospital even if they feel better, because it can come back"],
  ["Use only an allergy pill and wait", "Have them stand up and walk around", "Save the pen for later"]);
e("drowning", "Someone is drowning", "Drowning is often quiet. The head is low in the water, and they do not call or wave.",
  ["Shout for help, and have someone call 911", "Reach out a pole, a towel or a branch, or throw something that floats", "Talk to them, so they know where help is", "Once they are out, check for breathing", "If they are not breathing, start with 2 breaths, then do CPR with pushes and breaths"],
  ["Jump in after them if you are not a trained lifeguard", "Push on the belly to get water out", "Wait for them to shout for help"],
  "Remember it like this: reach or throw, don't go.");
e("faint", "Fainting", "They feel dizzy, turn pale, and drop for a short time.",
  ["Lay them flat on their back", "Raise their legs a little if they are not hurt", "Loosen tight clothes, and give them fresh air", "Check that they are breathing", "Call 911 if they do not wake up within a minute, are hurt, pregnant, or have chest pain"],
  ["Splash them or slap them", "Sit them up in a chair right away", "Give a drink before they are fully awake"]);
e("panic", "Panic attack", "Sudden fear, a racing heart, shaking, and fast breathing. It feels awful, but usually passes in minutes.",
  ["Move to a quiet place", "Breathe in slowly for 4, hold for 4, breathe out for 4, hold for 4", "Name five things you can hear or touch", "Stay with them and speak calmly", "If there is chest pain, or you are not sure what it is, call 911"],
  ["Tell them to snap out of it", "Crowd around them", "Have them breathe into a bag"],
  "That slow counting is called box breathing. Soldiers use it to stay calm under stress.");

cat("injury", "Injuries", "Cuts, burns, breaks and more.");
e("bleeding", "Severe bleeding", "Blood spurts, soaks through a bandage, or will not stop.",
  ["Make sure you are safe, and call 911", "Find where the blood comes from", "Press hard on the wound with a cloth or your hands, and do not let up", "On an arm or leg, put a tourniquet 2 to 3 inches above the wound, not on a joint, and twist it until the bleeding stops", "Write down the time it went on", "In the shoulder or groin, where a tourniquet does not fit, pack the wound with cloth and press"],
  ["Lift the cloth again and again to look", "Loosen a tourniquet once it is on", "Pull out something stuck deep in the wound"],
  "You can find bleeding by touch. Sweep your hands along the arms, legs, neck and body, and feel for warm and wet. A tourniquet hurts. That is normal, and it saves lives.");
e("nosebleed", "Nosebleed", "Blood runs from the nose.",
  ["Sit up and lean a little forward", "Pinch the soft part of the nose shut", "Hold it for 10 to 15 minutes without letting go to check", "Breathe through your mouth", "Get medical help if it lasts more than 30 minutes, or came from a hard hit to the head"],
  ["Tilt the head back", "Lie down flat", "Blow the nose hard right after"]);
e("burn", "Burns", "Skin is red, blistered, white or black.",
  ["Get away from the heat, and stop the burning", "Cool it with clean, cool running water, for up to 20 minutes", "Take off rings and tight things before it swells", "Cover it loosely with a clean cloth", "Call 911 for a burn that is large, deep, or on the face, hands, feet or groin"],
  ["Put ice or butter on it", "Pop the blisters", "Pull off clothes that are stuck to the skin"]);
e("chemburn", "Chemicals on the skin or in the eyes", "Burning pain after touching a cleaner, acid or other chemical.",
  ["Move away from the chemical, and protect your own hands", "Brush off dry powder first", "Take off clothes that have it on them", "Rinse with lots of running water, at least 15 to 20 minutes", "Call Poison Control at 1-800-222-1222, or 911 if it is bad"],
  ["Rub the eyes", "Pour another chemical on it to cancel it out", "Stop rinsing after a few seconds"]);
e("shock", "Electric shock", "Someone touched a live wire, a bad plug, or a power line.",
  ["Do not touch them while they touch the power", "Shut off the power at the breaker, or pull the plug if that is safe", "Call 911", "When the power is off, check for breathing, and start CPR if needed", "Look for burns, and have every shock checked by a doctor"],
  ["Grab them with your bare hands", "Go near a fallen power line", "Throw water on it"]);
e("fracture", "Broken bone", "Pain, swelling, a strange shape, or it cannot be moved.",
  ["Keep it still, just as you found it", "Call 911 if it is the leg, hip, neck or back, or if bone shows", "Press around a bleeding wound, not on the bone", "Put a cold pack wrapped in cloth on it", "Splint it only if you must move them, past the joint above and the joint below"],
  ["Push the bone back in", "Test it by making them walk", "Give a big meal, in case they need surgery"]);
e("spine", "Head, neck or back injury", "After a fall, crash or dive: neck pain, numbness, or they cannot move.",
  ["Call 911", "Tell them not to move", "Hold their head still, in line with the body, with your hands on both sides", "Leave a helmet on, unless you cannot get to the airway", "Move them only if there is danger, like fire, or to do CPR"],
  ["Sit them up to see if they are fine", "Turn the head from side to side", "Take them to the hospital in your car"]);
e("concussion", "A hard hit to the head", "Headache, confusion, throwing up, light hurts, or they do not remember.",
  ["Stop what they were doing, and have them rest", "Call 911 if they pass out, throw up again and again, have a seizure, get worse, or one pupil is bigger", "Watch them closely for a day or two", "Have a doctor check them before they go back to sports"],
  ["Send them back into the game", "Let them drive", "Leave them alone for the night"]);
e("sprain", "Sprain or strain", "A joint or muscle is sore and swollen after a twist.",
  ["Stop, and rest it", "Put ice wrapped in a cloth on it, about 20 minutes at a time", "Wrap it, snug but not tight", "Raise it above the heart", "See a doctor if they cannot put weight on it, or it is numb"],
  ["Put ice right on the bare skin", "Keep running on it", "Wrap it so tight that the toes turn cold"],
  "Remember the word RICE: Rest, Ice, Compression, Elevation.");
e("eye", "Something in the eye", "Pain, tears, and a feeling of grit.",
  ["Wash your hands", "Blink a lot, and let the tears work", "Rinse the eye with clean water", "If something is stuck in the eye, cover it with a paper cup without touching it", "Get medical help if it still hurts, or if sight changes"],
  ["Rub the eye", "Pull out something that is stuck in the eyeball", "Use tweezers near the eye"]);
e("tooth", "Knocked out tooth", "A grown-up tooth came out after a hit.",
  ["Pick it up by the top, not the root", "Rinse it quickly if it is dirty", "Put it back in the hole if you can, and bite softly on a cloth", "If you cannot, keep it in cold milk", "Get to a dentist within 30 minutes if possible"],
  ["Scrub the root", "Let the tooth dry out", "Put a baby tooth back in"]);
e("amputation", "A finger or limb is cut off", "A part of the body is cut off.",
  ["Call 911", "Stop the bleeding first: press hard, or use a tourniquet", "Wrap the part in clean damp cloth, and put it in a sealed bag", "Put that bag on ice", "Send it with them to the hospital"],
  ["Put the part right on the ice", "Look for the part before stopping the bleeding", "Throw the part away"]);
e("impaled", "Something is stuck deep in the body", "A knife, stick, glass or metal is stuck in the body.",
  ["Call 911", "Leave it in. It may be holding back the bleeding", "Press around it, not on it", "Pad around it with cloth so it cannot move", "Keep them still and warm"],
  ["Pull it out", "Push it in deeper", "Have them walk to the car"]);
e("gunshot", "Gunshot or stab wound", "There is a deep wound from a bullet or a blade.",
  ["Get to a safe place first", "Call 911", "Press hard on the wound", "Use a tourniquet on an arm or a leg, and pack deep wounds with cloth", "Look for a second wound on the other side", "Keep them warm until help comes"],
  ["Dig for the bullet", "Give food or a drink", "Leave the person to chase the attacker"]);
e("crush", "Someone is pinned or crushed", "A heavy thing is on top of them.",
  ["Check that nothing else will fall", "Call 911 right away, and say how long they have been pinned", "If it just happened and you can do it safely, lift it off", "Stop any bleeding", "Keep them warm, and keep talking to them"],
  ["Crawl under the load yourself", "Pull hard on their arms", "Have them stand up right after"]);

e("bodyshock", "Shock, when the body shuts down", "After a bad injury or illness: pale, cold, damp skin, a fast weak heartbeat, fast breathing, confusion.",
  ["Call 911", "Stop any bleeding", "Lay them down flat, and keep them still", "Keep them warm with a blanket or coat", "Watch the breathing, and be ready to start CPR"],
  ["Give them food or a drink", "Make them stand up", "Put a heater right on them"]);
e("fall", "Someone fell and cannot get up", "You hear a thud, or find someone on the floor.",
  ["Ask them to stay still, and ask what hurts", "Call 911 if the head, neck, back or hip hurts, if they passed out, or take blood thinners", "If nothing hurts, let them roll to one side, and rest", "Put a strong chair near, so they can get to their knees, then push up", "Stay near them, and tell a doctor about the fall"],
  ["Pull them up by the arms", "Hurry them", "Keep the fall a secret from the doctor"],
  "If you live alone, a watch or a pendant that calls for help is a good friend. Some feel a fall by themselves.");
cat("sick", "Sickness and poison", "When the body is in trouble from the inside.");
e("seizure", "Seizure", "They fall, shake, stiffen, or stare and do not answer.",
  ["Time it", "Move hard and sharp things away", "Put something soft under the head", "Turn them on their side", "Call 911 if it lasts more than 5 minutes, comes again, is their first, or happens in water", "Stay until they are fully awake"],
  ["Put something in their mouth", "Hold them down", "Give them water while they shake"]);
e("lowsugar", "Low blood sugar in diabetes", "Shaky, sweaty, confused, cranky or weak.",
  ["Ask if they have diabetes", "If they are awake and can swallow, give 15 to 20 grams of sugar: glucose tablets, juice or regular soda", "Wait 10 to 15 minutes, and give more if they are not better", "Then give a snack", "Call 911 if they pass out or cannot swallow"],
  ["Give insulin", "Give diet soda", "Pour a drink into the mouth of someone who is passed out"],
  "Talking glucose meters say the number out loud.");
e("highsugar", "High blood sugar in diabetes", "Very thirsty, going to the bathroom a lot, fruity breath, throwing up, sleepy.",
  ["Help them check their blood sugar", "Follow their diabetes plan", "Give water if they are awake", "Call 911 if they are confused, breathing fast, throwing up, or very sleepy"],
  ["Give them candy", "Guess at an insulin dose", "Let them sleep without checking"]);
e("poison", "Someone swallowed poison", "Burns around the mouth, an open bottle, strange breath, or sudden sickness.",
  ["If they pass out, have a seizure, or cannot breathe, call 911", "Otherwise call Poison Control, 1-800-222-1222, day or night", "Tell them what it was, how much, and when. Keep the bottle", "Do exactly what they tell you"],
  ["Make them throw up", "Wait for signs to show up", "Give milk or salt water because you heard it helps"]);
e("overdose", "Drug overdose", "Very sleepy or cannot wake up, slow or no breathing, blue or gray lips, tiny pupils, gurgling.",
  ["Shout, and rub the breastbone hard", "Call 911", "Spray naloxone, also called Narcan, into one nostril", "If they are not breathing, start CPR with breaths", "Give another dose after 2 to 3 minutes if nothing changes", "If they breathe, roll them on their side, and stay"],
  ["Let them sleep it off", "Put them in a cold shower", "Leave because you are afraid of trouble"],
  "Naloxone does no harm if it was not opioids. Many states protect people who call for help.");
e("alcohol", "Alcohol poisoning", "Cannot wake up, slow breathing, cold or gray skin, throwing up while asleep.",
  ["Call 911", "Keep them on their side, so they do not choke", "Stay with them, and watch the breathing", "Keep them warm", "Start CPR if the breathing stops"],
  ["Give them coffee", "Let them sleep it off alone", "Put them in a cold shower"]);
e("carbon", "Carbon monoxide", "The alarm beeps 4 times and pauses. Or several people have a headache, feel dizzy and sick. You cannot see it or smell it.",
  ["Get everyone outside to fresh air right now", "Call 911 from outside", "Count everybody", "Tell the medics about any headache or dizziness", "Go back in only when the fire department says so"],
  ["Open a window and stay inside", "Take the battery out of the alarm", "Run a generator or a grill inside or in the garage"],
  "Know the two alarms by ear. A smoke alarm beeps 3 times and pauses. A carbon monoxide alarm beeps 4 times and pauses. You can practice them in this game.");
e("foodsick", "Food poisoning", "Throwing up, diarrhea and cramps after eating.",
  ["Take small sips of water or a rehydration drink", "Rest", "See a doctor for blood, a fever over 102, signs of drying out, or if it lasts more than 3 days", "Wash your hands well, and do not cook for others", "Throw out the bad food"],
  ["Stop drinking anything", "Taste the food again to check", "Go to work in a kitchen the same day"]);
e("dehydration", "Dehydration", "Thirst, dark urine, dizziness, dry mouth, and no energy.",
  ["Stop, and get into the shade", "Sip water, or a drink with salts", "Rest until you feel well", "Call 911 if they are confused, faint, or cannot keep a drink down"],
  ["Drink alcohol", "Swallow salt tablets", "Keep marching until you are done"]);
e("fever", "High fever", "Hot skin, chills, and aches.",
  ["Take the temperature", "Give fluids, light clothes and rest", "For a baby under 3 months with 100.4 or more, call the doctor right away", "Get help at once for a stiff neck, trouble breathing, confusion, a seizure, or a rash that does not fade when pressed"],
  ["Rub the skin with alcohol", "Give aspirin to a child or teen", "Pile on heavy blankets"]);
e("sepsis", "Sepsis, when an infection takes over", "An infection plus fast breathing, a racing heart, confusion, great pain, or cold, clammy skin.",
  ["Call 911, or go to the emergency room now", "Say the words: I am worried about sepsis", "Tell them about any infection, cut or surgery", "Bring a list of medicines"],
  ["Wait until the next day", "Finish some old antibiotics from the cabinet", "Treat it at home with rest"]);
e("appendix", "Terrible belly pain", "Bad pain that will not stop, often low on the right side, with fever or throwing up.",
  ["Go to the emergency room, or call 911 if it is very bad", "Lie still in the way that hurts least", "Do not eat or drink, in case of surgery", "Tell them when it began, and where it moved"],
  ["Take a laxative", "Put a hot pad on it and wait for days", "Eat a big meal"]);
e("birth", "A baby is coming right now", "Strong pains close together, and she feels the need to push.",
  ["Call 911, and put it on speaker", "Wash your hands, and get clean towels", "Help her lie down or lean back, and let her push when she must", "Support the baby's head as it comes, and do not pull", "Dry the baby, and lay it on the mother's bare chest under a dry towel", "Leave the cord alone, and wait for the medics"],
  ["Pull on the baby", "Cut the cord with kitchen scissors", "Tell her to cross her legs and hold it"]);
e("pandemic", "Pandemic or outbreak", "Health officials say a sickness is spreading.",
  ["Get your news from the CDC and your local health department", "Wash your hands often, for 20 seconds", "Stay home when you are sick", "Cover coughs, and wear a mask when officials advise it", "Keep about two weeks of food and medicine, if you can", "Ask your doctor about vaccines"],
  ["Share rumors before you check them", "Go to a party while you are sick", "Buy everything on the shelf"]);

e("altitude", "Altitude sickness", "High in the mountains: headache, sick stomach, no sleep. It is bad when someone is confused, stumbles, or cannot breathe at rest.",
  ["Stop climbing", "Rest, and drink water", "Go down if it does not get better", "Go down at once, and call for help, if they are confused, stumble, or cannot breathe at rest"],
  ["Keep on climbing", "Take sleeping pills", "Leave the sick person alone in a tent"]);
e("spiked", "Someone put something in a drink", "Suddenly very drunk or sleepy after a small drink, confused, or cannot remember.",
  ["Get to a friend or a worker you trust", "Call 911 if they are hard to wake, or have trouble breathing", "Stay with them the whole time", "Go to a hospital soon, and ask for a test", "Keep the drink, if you can, and report it"],
  ["Let a stranger take them home", "Leave them to sleep it off", "Finish the drink"]);
e("pet", "Pet or guide dog emergency", "An animal is hurt, bloated, poisoned, or too hot.",
  ["Stay calm, and be careful, because an animal in pain may bite", "Call your vet, or the nearest emergency vet", "For poison, call animal poison control at 1-888-426-4435. They may charge a fee", "Press on a bleeding wound with a clean cloth", "Cool a hot dog with cool water and a fan, then go to the vet"],
  ["Give it human pain pills", "Make it throw up with no advice from a vet", "Wait overnight when the belly is hard and swollen"]);
cat("mind", "Mind and safety", "Asking for help is what strong people do.");
e("suicide", "Someone is thinking about suicide", "They talk about wanting to die, feel trapped or a burden, or give away things they love.",
  ["Take it seriously, and stay with them", "Ask directly: are you thinking about suicide? Asking does not plant the idea", "Listen, and do not judge", "Call or text 988, day or night", "Help keep anything dangerous away from them", "Call 911 if they are in danger right now"],
  ["Promise to keep it a secret", "Tell them they have nothing to be sad about", "Leave them alone"],
  "If this is about you: you matter. Call or text 988 now, or tell somebody near you. Veterans and service members can press 1. You do not have to be sure it is bad enough.");
e("abuse", "Abuse at home", "Someone hits, threatens, controls or touches you or another person in a wrong way.",
  ["If you are in danger now, get out and call 911", "Tell a person you trust. It is not your fault", "In the United States, call 1-800-799-7233 for help with abuse at home", "For a child in trouble, call 1-800-422-4453", "Pack a small bag with papers, keys and money, and make a safe plan"],
  ["Keep it secret because they said so", "Tell the abuser that you plan to leave", "Think that you earned it"]);
e("assault", "Sexual assault", "Someone was touched or forced without saying yes.",
  ["Get to a safe place, and call 911 if there is danger", "Tell someone you trust. It was not your fault", "Call 1-800-656-4673, day or night", "Go to a hospital soon, even with no injury you can feel", "If you can, wait to wash or change, to save evidence"],
  ["Blame the person it happened to", "Tell everyone what happened without asking them", "Say that it is too late to get help"]);
e("traffick", "Human trafficking", "Someone cannot leave a job or a place, seems afraid, is watched all the time, or has no papers or money of their own.",
  ["Call 911 if someone is in danger now", "Call the hotline, 1-888-373-7888, or text 233733", "Note places, times, and car plates or voices", "Let trained people take it from there"],
  ["Face the trafficker yourself", "Try a rescue on your own", "Post their names online"]);
e("bully", "Bullying and hazing", "Someone is hurt, shamed or left out again and again, in person or online.",
  ["Get away from it, and stay near friends", "Say stop, in a clear voice, if it is safe", "Save messages and pictures as proof", "Report it to a leader, a parent or a teacher", "Stand with the person who is picked on"],
  ["Join in, so that they like you", "Hit back first", "Say it is just a tradition"],
  "In the real armed forces, hazing is against the rules. Reporting it is the honorable thing to do.");

cat("fire", "Fire and home", "What to do when home is the danger.");
e("housefire", "House fire", "The smoke alarm beeps 3 times and pauses, or you smell smoke.",
  ["Shout fire, and get low under the smoke", "Feel each door with the back of your hand. If it is hot, use another way", "Get out, and close doors behind you", "Meet at your meeting place", "Call 911 from outside", "Tell the firefighters if anyone is still inside"],
  ["Go back in for your things or a pet", "Hide in a closet or under the bed", "Stop to get dressed and pack"],
  "Practice your way out by touch, with your eyes closed: count the doors, and follow the wall. A guide dog should leave with you, on the leash.");
e("trapped", "Trapped by fire", "The way out is blocked by smoke or fire.",
  ["Close the door between you and the fire", "Stuff clothes or towels along the bottom of the door", "Call 911, and tell them the exact room", "Open a window a little if no smoke comes in", "Signal with a light, a bright cloth, or by shouting"],
  ["Open the hot door", "Break every window", "Get into the shower and wait quietly"]);
e("onfire", "Your clothes are on fire", "Clothes catch a flame.",
  ["Stop right where you are", "Drop to the ground, and cover your face", "Roll over and over until the fire is out", "Cool the burn with cool water", "Call 911"],
  ["Run for help", "Wave your arms at the flames", "Pull burned clothes over your head"]);
e("grease", "Fire on the stove", "Oil or food in a pan is burning.",
  ["Slide a metal lid over the pan", "Turn off the heat", "Leave it covered until it is cold", "If it grows, get out, close the door, and call 911"],
  ["Pour water on it", "Carry the pan outside", "Fan it with a towel"]);
e("electricfire", "Electrical fire", "Sparks, a burning smell, or smoke from a plug or a machine.",
  ["Turn off the power, if you can do it safely", "Use only a fire extinguisher marked for C, or A B C", "Get out if it does not go out at once", "Call 911", "Have an electrician check before you use it again"],
  ["Throw water on it", "Touch the burning cord", "Plug it in again to test it"]);
e("extinguisher", "Using a fire extinguisher", "The fire is small, everyone else is leaving, 911 is called, and the way out is behind you.",
  ["Pull the pin", "Aim low, at the base of the fire", "Squeeze the handle", "Sweep from side to side", "Back out, and leave if it does not go out"],
  ["Fight a fire that is bigger than you", "Let the fire get between you and the door", "Aim at the top of the flames"],
  "The word is PASS: Pull, Aim, Squeeze, Sweep.");
e("gas", "Gas leak", "A smell like rotten eggs, or a hissing sound near a gas pipe.",
  ["Leave right away, with everyone, and leave the door open", "Get far away", "Call 911 or the gas company from outside", "Go back only when they say it is safe"],
  ["Turn a light on or off", "Light a match to look for it", "Use your phone inside the house"]);
e("power", "Power outage", "Everything goes quiet: the fridge, the fan, the heat.",
  ["Use flashlights, not candles", "Unplug machines, so a surge does not hurt them", "Keep the fridge and freezer closed", "Run a generator outside only, at least 20 feet from doors and windows", "Go to a cool or warm shelter if you need one", "Check on neighbors, most of all those who use medical machines"],
  ["Heat the house with a grill or the oven", "Run a generator in the garage", "Touch lines that are down"],
  "Keep a charged battery for your phone and your screen reader. If you use a medical machine, tell the power company now, before an outage.");
e("water", "No safe tap water", "Officials say to boil water, or the taps run dry.",
  ["Use bottled water, if you have it", "Or boil the water at a full boil for one minute, three minutes in high mountains", "Use safe water to drink, cook, and brush your teeth", "Store one gallon a day for each person, enough for several days"],
  ["Drink it because it looks clear", "Use a filter alone and think it kills everything", "Boil water that has chemicals in it"]);
e("pipe", "Burst pipe or flooded basement", "You hear water running, or step into it.",
  ["Shut off the main water valve", "Stay out of water that is near plugs or machines", "Have the power shut off, if it can be done from a dry place", "Call a plumber", "Dry everything within a day or two, so mold does not grow"],
  ["Walk through the water to unplug something", "Ignore a small leak", "Use an open flame on a frozen pipe"],
  "Learn where the valve is by touch today, and tie a string on it.");
e("elevator", "Stuck in an elevator", "It stops, and the door does not open.",
  ["Stay calm. You have air, and you will not fall", "Press the button with the bell, or the phone", "Tell them the building and the elevator number", "Call 911 if someone is sick, or nobody answers", "Sit down and wait"],
  ["Pry the doors open and climb out", "Climb through the roof", "Jump up and down"],
  "The alarm button is most often at the very bottom of the buttons, with a bell in braille and raised print.");

cat("weather", "Weather", "When the sky is the danger.");
e("tornado", "Tornado", "A siren, a phone alert, a loud roar like a train, or a sudden calm after hail.",
  ["Go to the basement, or a small inside room on the lowest floor, with no windows", "Get low, and cover your head and neck", "Get under something strong, or cover up with a mattress", "Keep your phone and shoes with you", "Stay until the warning is over"],
  ["Open the windows", "Stay in a mobile home", "Hide under a highway bridge"],
  "A watch means it could happen. A warning means it is happening: take cover. In a car with no building near, buckle up and get your head down, or lie in a low ditch and cover your head.");
e("hurricane", "Hurricane", "Days of warnings, then strong wind, rain and high water.",
  ["Leave early if officials tell you to", "Fill your water, charge batteries, and fill the car", "Close shutters, and bring in loose things", "During the storm, stay in an inside room, away from windows", "Wait for the all clear, because the calm eye passes and the wind comes back"],
  ["Go outside when it gets calm in the middle", "Stay for a storm surge to watch", "Tape the windows and call it done"]);
e("flood", "Flood or flash flood", "Heavy rain, water on the road, or a sudden roar in a canyon or stream.",
  ["Go to high ground right away", "Turn around, don't drown", "Leave if officials say so", "Stay away from power lines and wet plugs", "If the car stalls in rising water, get out and go up"],
  ["Walk or drive through moving water", "Camp in a dry stream bed in a storm", "Go up into a closed attic with no way out"],
  "Six inches of moving water can knock you down. One or two feet can carry a car away.");
e("lightning", "Thunder and lightning", "If you can hear thunder, lightning can hit you.",
  ["Go into a building or a hard top car at once", "Stay off corded phones, and away from water and pipes", "Wait 30 minutes after the last thunder", "If someone is hit, call 911 and start CPR. They are safe to touch"],
  ["Stand under a tree", "Lie flat on the ground", "Keep on swimming until it rains"],
  "Hearing is the best tool here. When thunder roars, go indoors.");
e("blizzard", "Blizzard or ice storm", "Heavy snow, strong wind, and you cannot find your way.",
  ["Stay inside, and stay dry", "Wear layers, and close off rooms you do not use", "In a stuck car, stay with it. Run the engine about 10 minutes an hour", "Clear snow off the tail pipe first, and open a window a little", "Tie a bright cloth on the car", "Shovel slowly, and rest often"],
  ["Walk off to look for help in the storm", "Heat the room with a grill", "Sleep with the car running"]);
e("heat", "Heat exhaustion", "Heavy sweat, cold damp skin, cramps, headache, dizziness, feeling sick.",
  ["Move to a cool place", "Loosen or take off extra clothes", "Put cool wet cloths on the skin, and fan them", "Give small sips of water", "Get medical help if they throw up, get worse, or it lasts over an hour"],
  ["Keep on training", "Give a drink with alcohol", "Bundle them up"]);
e("heatstroke", "Heat stroke", "Confused, passing out, or having a seizure in the heat, with a very hot body. The skin may be dry, or wet with sweat.",
  ["Call 911. This can kill", "Move them to the shade", "Cool them fast: put them in cold water up to the neck if you can, with someone holding the head up", "Or soak them with cold water, and put ice on the neck, armpits and groin", "Keep cooling until help takes over"],
  ["Give a drink to someone who is confused", "Give a fever pill", "Wait to see if they cool off alone"],
  "In the army they say: cool first, transport second.");
e("coldbody", "Hypothermia, when the body gets too cold", "Shaking, slurred words, clumsy hands, sleepy. In bad cases the shaking stops.",
  ["Call 911", "Get them inside, and be gentle", "Take off wet clothes", "Warm the middle of the body first: chest, neck and head, with blankets", "Give warm sweet drinks if they are fully awake", "If you find no breathing, start CPR"],
  ["Rub the arms and legs hard", "Put them in a hot bath", "Give alcohol to warm them up"]);
e("frostbite", "Frostbite", "Fingers, toes, nose or ears are numb, hard, and pale or waxy.",
  ["Get into a warm place", "Take off wet things and rings", "Soak in warm, not hot, water, only if it will not freeze again", "Put soft dry cloth between fingers and toes", "Get medical help"],
  ["Rub it with snow", "Hold it to a fire or a heater", "Walk on frozen feet if you can help it"]);
e("dust", "Dust storm", "A wall of dust comes, and drivers cannot see.",
  ["Pull off the road, as far as you can", "Turn off all your lights, and set the parking brake", "Take your foot off the brake, so nobody follows your lights into you", "Stay buckled, with windows and vents closed", "On foot, cover your nose and mouth, and get low behind something solid"],
  ["Stop in the driving lane", "Leave your lights on beside the road", "Speed up to outrun it"]);
e("hail", "Hail", "Balls of ice hit the roof.",
  ["Get inside, away from windows", "Outside, cover your head with your arms or a bag", "In a car, pull over, and turn your face away from the glass", "Wait until it is over"],
  ["Run out to save the car", "Stand by a skylight", "Shelter in a low ditch that can flood"]);
e("wind", "Severe wind", "Gusts strong enough to break trees.",
  ["Go inside, away from windows", "Stay away from trees and power lines", "Bring in or tie down loose things before it comes", "Drive slowly, with both hands on the wheel, or do not drive"],
  ["Shelter under a big tree", "Touch a fallen wire", "Climb a ladder to fix the roof"]);

cat("earth", "Earth, water and wild land", "When the ground moves, and when you are far from home.");
e("earthquake", "Earthquake", "The ground shakes, and you hear rumbling and rattling.",
  ["Drop to your hands and knees", "Cover your head and neck, under a strong table if one is near", "Hold on until the shaking stops", "Then check for injuries, gas and fire", "Expect more shakes, called aftershocks", "If you are near the sea, go to high ground"],
  ["Run outside while it shakes", "Stand in a doorway", "Use the elevator"],
  "In a wheelchair: lock the wheels, bend over, and cover your head and neck. In bed: stay there, and cover your head with the pillow.");
e("rubble", "Trapped under rubble", "A building fell, and you cannot get out.",
  ["Cover your nose and mouth with cloth", "Move as little as you can, so you do not stir up dust", "Tap on a pipe or a wall, 3 times, again and again", "Use a whistle if you have one", "Shout only as a last choice"],
  ["Light a match", "Kick at the rubble", "Shout until you have no voice"]);
e("tsunami", "Tsunami", "A strong or long earthquake at the coast, a loud roar from the sea, or the water pulls far back.",
  ["Go to high ground, or far inland, right away", "Go on foot if the roads are full", "If you cannot get away, go up in a strong building, third floor or higher", "Stay there. More waves come, for hours", "Wait for officials to say it is safe"],
  ["Go to the beach to see it", "Go home after the first wave", "Wait for a siren when the ground shook hard"]);
e("volcano", "Volcano", "Warnings, rumbling, ash falling like gray snow.",
  ["Leave if officials say so", "Stay out of valleys and low places, where mud can flow", "In falling ash, stay inside with doors and windows closed", "Wear a tight mask and goggles outside", "Clear heavy ash off the roof only if officials say it is safe"],
  ["Go up to see the lava", "Drive fast through thick ash", "Wear contact lenses in the ash"]);
e("landslide", "Landslide or mudflow", "Cracking trees, knocking rocks, a rumble that grows, or doors that start to stick.",
  ["Leave right away, if it is safe", "Move out of its path, to the side, and up", "If you cannot get away, curl up and cover your head", "Stay away after, because more may fall", "Report broken pipes and wires"],
  ["Cross a bridge while mud is flowing below", "Sleep in a low room below a steep hill in heavy rain", "Try to outrun it straight downhill"]);
e("avalanche", "Avalanche", "A loud crack, and snow slides down the mountain.",
  ["Move to the side, off the slab", "Let go of poles and heavy gear, but keep your pack", "Grab a tree, or fight to stay on top", "Before it stops, make an air space in front of your face", "If a friend is buried, search at once with a beacon and probe, and dig"],
  ["Go alone into snowy back country", "Shout under the snow the whole time", "Leave right away to get help, when you could dig"]);
e("wildfire", "Wildfire", "Smoke, ash, an orange sky, or an alert to leave.",
  ["Leave early. Do not wait to be told twice", "Take your go bag, medicine, papers and pets", "Wear long cotton clothes and a tight mask", "Close all windows and doors, and leave lights on so crews can find the house", "If you are trapped in a car, park away from brush, close it up, get low, and call 911"],
  ["Stay with a garden hose", "Drive into thick smoke", "Go back before officials say so"]);
e("sinkhole", "Sinkhole", "New cracks, a dip in the ground, or doors that will not close.",
  ["Get everyone out and far away", "Call 911", "Keep others back, and mark the place if you can do it from far away", "Call your insurance company, and wait for experts"],
  ["Go to the edge to look down", "Fill it with trash", "Park next to it"]);
e("lost", "Lost in the wild", "You do not know which way is back.",
  ["Stop. Sit down, and stay calm", "Think, observe and plan", "Stay in one place, near an open spot", "Signal: 3 of anything means help, such as 3 whistle blasts", "Call or text 911, even with a weak signal", "Make a shelter before dark, then see to water, then food"],
  ["Keep walking fast in the dark", "Eat plants you do not know", "Split up the group"],
  "The word is STOP: Stop, Think, Observe, Plan. A whistle carries farther than your voice.");
e("ripcurrent", "Rip current", "The sea pulls you away from the beach.",
  ["Stay calm, and float", "Do not fight the current", "Swim along the beach, not toward it", "When the pull stops, swim back at an angle", "If you cannot, float, wave and shout for help"],
  ["Swim straight back against the pull", "Swim after someone with no float", "Swim where there is no lifeguard"]);
e("ice", "Fell through the ice", "You break through into freezing water.",
  ["Get control of your breathing. The gasping slows in about a minute", "Turn back to the side you came from, where the ice held you", "Put your arms on the ice, and kick your legs until you are flat", "Roll away from the hole. Do not stand up", "Get warm and dry, and call 911"],
  ["Take off your winter clothes in the water", "Stand up right away", "Run out on the ice to help someone"],
  "Rescuers use the rule: reach, throw, row, then go. Going onto the ice is for trained teams.");
e("bear", "Bear, cougar, wolf or coyote", "A large wild animal is near.",
  ["Stop, and do not run", "Speak in a low, calm voice, and back away slowly", "Make yourself look big, and pick up small children", "Use bear spray when it is about 30 feet away", "If a black bear, cougar, wolf or coyote attacks, fight back", "If a brown bear attacks to defend itself, lie on your belly, cover your neck, and play dead"],
  ["Run away", "Climb a tree to get away from a black bear", "Get between a mother and her cubs"]);
e("dog", "Dog or animal bite", "An animal broke the skin.",
  ["Get away from the animal", "Wash the bite with soap and running water, for several minutes", "Press to stop the bleeding, and cover it", "See a doctor about rabies and tetanus", "Report the animal"],
  ["Catch a wild animal with your hands", "Skip the doctor after a bat bite", "Stare into an angry dog's eyes"],
  "If a dog runs at you: stand still like a tree. If you fall, curl up like a rock, and cover your neck.");
e("snake", "Snake bite", "Two marks, pain and swelling after a bite.",
  ["Move away from the snake", "Call 911", "Stay still and calm, with the bite held about level with the heart", "Take off rings and tight clothes", "Remember what the snake was like, or the sound of a rattle"],
  ["Cut the bite and suck out the poison", "Put on a tourniquet or ice", "Catch the snake to show the doctor"]);
e("sting", "Bee, wasp or scorpion sting", "Sharp pain, a red bump, and swelling.",
  ["Move away from the insects", "Scrape or pull out the stinger quickly", "Wash it, and use a cold pack in cloth", "Watch for trouble breathing or swelling of the face", "If that happens, use an epinephrine pen and call 911"],
  ["Swat at a swarm", "Wait to see if a swollen throat gets better", "Jump into water to hide from bees"],
  "If a swarm comes after you, run in a straight line, cover your face, and get inside.");
e("spider", "Spider or tick bite", "A bite that hurts or grows, or a small tick stuck in the skin.",
  ["For a tick, grab it close to the skin with fine tweezers, and pull straight up", "Wash the bite with soap and water", "Use a cold pack on a spider bite", "See a doctor for bad pain, cramps, a growing sore, a fever or a rash"],
  ["Burn the tick with a match", "Cover the tick in nail polish", "Twist and jerk the tick"]);
e("jellyfish", "Jellyfish sting", "Burning pain in lines on the skin, in the sea.",
  ["Get out of the water", "Call 911 for trouble breathing, a sting over a large area, or a swollen face", "Rinse with sea water, and take off bits of tentacle with gloves or tweezers", "Soak in hot water, about as hot as you can stand without a burn, for 20 minutes or more"],
  ["Rub it with sand", "Rinse with fresh cold water", "Urinate on it"]);
e("plant", "Poison ivy, oak or sumac", "An itchy rash with blisters after a walk in the woods.",
  ["Wash the skin with soap and cool water right away", "Wash clothes, tools and pets too", "Use calamine or an anti itch cream", "See a doctor if it is on the face or everywhere", "Call 911 if you breathed smoke from burning plants and cannot breathe well"],
  ["Burn the plants", "Scratch the blisters open", "Pet the dog that ran through it"]);

cat("travel", "Roads, water and air travel", "Emergencies on the move.");
e("crash", "Car crash", "Your car hits something, or you see a crash.",
  ["Stop, and turn on your hazard lights", "Check yourself, then the others", "Call 911", "Move away from traffic, if you can", "Help with bleeding and breathing", "Trade names and insurance, and take notes"],
  ["Drive away", "Stand between the cars", "Pull a hurt person out when there is no danger"]);
e("brakes", "Brakes fail", "You press the brake, and it goes to the floor.",
  ["Pump the brake pedal fast", "Shift down to a lower gear", "Pull the parking brake slowly", "Turn on hazard lights, and honk", "Steer to an open place or up a hill"],
  ["Turn the engine off while you are going fast", "Yank the parking brake all at once", "Jump out"]);
e("tire", "Flat tire or blowout at speed", "A loud bang, and the car pulls to one side.",
  ["Hold the wheel tight with both hands", "Keep straight", "Let your foot off the gas, slowly", "Let the car slow by itself, then pull far off the road", "Turn on your hazard lights"],
  ["Slam on the brakes", "Jerk the wheel", "Change the tire next to fast traffic"]);
e("carwater", "Car in deep water", "Your car goes into a lake, a river or a canal.",
  ["Seat belt off", "Window open or broken, right away", "Children out first, the oldest first", "Get out through the window, and swim to safety", "Call 911 once you are out"],
  ["Call 911 before you get out", "Open the door as the car floats", "Wait for the car to fill up"],
  "Say it like this: seat belts off, windows open, out, children first. You have about one minute.");
e("stranded", "Stuck in traffic danger or broken down", "Your car dies on a busy road.",
  ["Get as far off the road as you can", "Turn on your hazard lights", "Stay buckled inside if you cannot get far from traffic", "If you can, wait behind the guard rail", "Call for help"],
  ["Stand behind the car", "Walk along the highway in the dark", "Get in a car with a stranger"]);
e("traintrack", "Car stuck on train tracks", "Your car stops on the tracks.",
  ["Get everyone out right now", "Get far away from the tracks, even if no train comes", "If a train comes, run toward it at an angle, away from the tracks, so flying parts miss you", "Call the number on the blue sign at the crossing, or 911"],
  ["Stay to restart the car", "Go back for your bags", "Run in the direction the train is going"]);
e("subway", "Fell on subway or train tracks", "You or someone else fell from the platform.",
  ["Shout for help, and tell people to stop the train", "Stay away from the third rail, which has deadly power", "Get to the end of the platform or a ladder, if there is time", "If a train comes, lie flat between the rails if there is a deep space, or press into a space under the platform edge", "Have others push the emergency button and wave at the driver"],
  ["Jump down after someone", "Touch any rail", "Pick up a dropped phone"],
  "With a cane, find the bumpy strip at the edge, and stop there. Listen, and check with your cane for the floor of the train before you step in.");
e("plane", "Airplane emergency", "The crew shouts brace, or masks drop.",
  ["Put on your own mask first, then help others", "Buckle up low and tight", "Get into the brace position, head down", "When the plane stops, leave everything and go to the nearest open exit", "Cross your arms, and jump onto the slide", "Move far away from the plane"],
  ["Take your bags", "Blow up a life vest inside the plane", "Stop to film it"],
  "Count the rows to the exit in front and behind you when you sit down. Then you can find it in the dark. You can ask for a private safety talk before the flight.");
e("boat", "Boat sinking or man overboard", "The boat takes on water, or somebody falls in.",
  ["Put on a life jacket", "Shout man overboard, throw something that floats, and keep pointing at them", "Call Mayday on channel 16, and give your place", "Stay with the boat if it floats", "In cold water, pull your knees up, and stay close together"],
  ["Swim for a far shore", "Take off your clothes in the water", "Lose track of the person"]);
e("kidstransit", "Child or dog left in a hot car", "A child or a pet is alone in a closed car.",
  ["Check if they are awake, and call 911 right away", "Have someone look for the driver", "If they seem sick, get them out. Break a window far from them if you must", "Cool them down with cool water", "Stay until help comes"],
  ["Wait to see if the driver comes back soon", "Think a little open window is enough", "Leave because it is not your child"]);

e("dive", "Sick after scuba diving", "Joint pain, numbness, dizziness, rash or trouble breathing after a dive.",
  ["Call 911", "Lay them down flat", "Give oxygen if someone there is trained", "Call the Divers Alert Network, 1-919-684-9111", "Write down how deep and how long they were"],
  ["Go back down to fix it", "Fly home the same day", "Take a hot shower and wait"]);
e("mud", "Stuck in quicksand or deep mud", "The ground is like wet pudding, and your legs sink.",
  ["Stay calm. You will most likely float before you go under", "Drop your pack", "Lean back, and spread your arms, as if you float in water", "Wiggle one leg at a time, slowly, until it is free", "Roll or crawl to firm ground, and call for help if the tide is coming"],
  ["Kick hard and thrash", "Let someone pull you hard straight up", "Stand still and wait for the tide"]);
cat("people", "Danger from people", "Get away, get help, tell somebody.");
e("shooter", "Active shooter", "You hear shots, or people running and shouting.",
  ["Run, if there is a safe way out, and leave your things", "Hide, if you cannot run. Lock and block the door, lights off, phone silent", "Fight, only if your life is in danger, with all you have, as a team", "Call 911 when you are safe. You can text 911 in many places", "When the police come, keep your hands up, empty and open"],
  ["Go to see what is going on", "Pull the fire alarm", "Run up to the police"],
  "Tell the police early if you are blind or deaf, and say what is in your hand, for example: I am blind, this is a cane.");
e("lockdown", "Lockdown at school", "A voice says lockdown, lockdown.",
  ["Get into the nearest room", "Lock the door, and turn off the lights", "Stay away from the door and windows, low and quiet", "Put phones on silent, with the screen reader voice down", "Open only for the police, or a leader with a key"],
  ["Open the door to someone who knocks", "Go into the hall", "Make a phone call to chat"]);
e("robbery", "Robbery", "Someone demands your money or things.",
  ["Stay calm, and do what they say", "Keep your hands where they can be seen", "Say it before you reach for something", "Remember the voice, the height and the smell", "When they leave, lock the door and call 911"],
  ["Fight for your phone", "Chase them", "Make sudden moves"]);
e("breakin", "Someone breaks into your home", "You hear glass break, or steps where nobody should be.",
  ["Get out, if you can do it safely", "If not, lock yourself in a room", "Call 911, and whisper or stay on the line", "Stay quiet, and stay hidden", "Wait until the police say who they are"],
  ["Go and look for them", "Shout your hiding place", "Touch things before the police come"]);
e("kidnap", "Someone tries to grab you", "A person pulls at you, or tells you to come with them.",
  ["Yell: I don't know you! Help!", "Fight with everything: kick, bite, scratch, drop to the ground", "Run to a store, a house, or a crowd", "Call 911", "If you are taken, stay alert, remember sounds and turns, and look for a chance to get away"],
  ["Go along quietly", "Get into the car", "Keep it to yourself afterward"]);
e("missing", "A child or person is missing", "They are not where they should be, and nobody knows why.",
  ["Search the house, closets, cars and any water nearby, right away", "Call 911 at once", "Give age, clothes, a photo, and where they were last", "Have someone stay at home by the phone", "Call 1-800-843-5678 for a missing child"],
  ["Wait 24 hours", "Clean their room", "Search all alone and tell nobody"]);
e("followed", "Someone follows you", "The same steps or the same car stay behind you.",
  ["Go to a busy, open place", "Call someone, and say out loud where you are", "Change direction, or cross the street", "Tell a worker or an officer", "Call 911 if you feel in danger"],
  ["Go straight home", "Take a short cut through an alley", "Face them alone"]);
e("bomb", "Bomb threat or strange package", "A call, a note, or a bag that does not belong there.",
  ["Do not touch it", "Get far away, and warn others", "Call 911 from a safe distance", "If you take a threat by phone, keep them talking and write down every word and sound", "Do what the police say"],
  ["Open it to check", "Move it outside", "Use a radio or phone right beside it"]);
e("riot", "Riot or crowd crush", "The crowd gets so tight that you cannot move freely.",
  ["Leave early, when it still is easy", "Move at an angle to the edge, not against the crowd", "Keep your arms up in front of your chest, like a boxer, to keep room to breathe", "Stay on your feet. If you fall, curl up and protect your head", "Go with the push, then move out sideways when it lets up"],
  ["Push back against the crowd", "Bend down for something you dropped", "Climb up to get a better view"]);
e("terror", "Attack in a public place", "An explosion, a car driving into people, or a knife attack.",
  ["Get away, fast, and to the side of a car's path", "Get behind something solid", "Help the hurt when it is safe, and stop the bleeding", "Call 911", "Watch out for a second attack, and leave the place"],
  ["Stand and film", "Go back for your bag", "Spread rumors online"]);
e("scam", "Scams and stolen identity", "A call or message says to pay right now, with gift cards, or to keep it secret.",
  ["Stop, and hang up", "Call the real number, from your card or a bill", "Tell someone you trust", "Freeze your cards and your credit, and change passwords", "Report it at identitytheft.gov, or to the police"],
  ["Pay with gift cards", "Give out a code that was sent to your phone", "Let a stranger control your computer"]);

e("hostage", "Held hostage", "Someone will not let you leave, and may have a weapon.",
  ["Stay calm, and do what they say", "Keep your voice low, and make no sudden moves", "Eat, drink and rest when they let you", "Remember what you hear", "When rescue comes, get down, keep still, and show your empty hands"],
  ["Argue with them", "Stare them down", "Jump up when the police come in"]);
cat("hazard", "Chemicals, radiation and big events", "Rare, but good to know.");
e("chemspill", "Chemical spill or toxic cloud", "A strange smell, a truck or train crash, dead birds, or many people coughing.",
  ["Get away, uphill and upwind", "If officials say to stay in, go inside, and close doors, windows and vents", "Turn off fans and air conditioning", "Seal a room with plastic and tape, if they tell you to", "If it is on you, take off your clothes, and wash with soap and lots of water"],
  ["Go to look at the truck", "Walk through the spill", "Hide in a low basement from a heavy gas"]);
e("radiation", "Radiation leak from a power plant", "Sirens, or an alert from officials.",
  ["Get inside", "Close windows and doors, and turn off air from outside", "Go to the middle or the basement of the building", "Stay tuned to the radio", "Take potassium iodide only if officials tell you to", "Leave if they say to leave"],
  ["Eat food from the garden", "Take iodine from the medicine shelf", "Drive around to find out more"]);
e("nuclear", "Nuclear explosion", "An alert, a very bright flash, or a giant blast.",
  ["Get inside the nearest strong building, brick or concrete", "If you are outside at the flash, lie face down and cover your head", "Go to the basement or the middle, away from the roof and outer walls", "If you were outside after the blast, take off your outer clothes, and wash or wipe your skin and hair", "Stay inside at least 24 hours, unless officials say otherwise", "Listen to a battery or hand crank radio"],
  ["Look at the flash", "Drive away to find your family", "Use hair conditioner, which holds the dust in your hair"],
  "Three phrases to remember: get inside, stay inside, stay tuned.");
e("bio", "Germ attack or strange powder", "A letter with powder, or news of a germ released on purpose.",
  ["Put it down gently, and do not shake or smell it", "Leave the room, and close the door", "Wash your hands with soap and water", "Call 911", "Listen to health officials, and take the medicine they give"],
  ["Taste it", "Sweep it up", "Carry it around to show people"]);
e("emp", "Solar storm, or the grid goes down for days", "News of a strong solar storm, or long outages with no phones.",
  ["Use a battery or hand crank radio for news", "Save phone power, and send texts instead of calls", "Use food from the fridge first, then the freezer, then cans", "Keep cash and paper copies of phone numbers", "Work together with neighbors"],
  ["Drive around with no plan", "Use up all your batteries on the first day", "Run a generator indoors"]);
e("cyber", "Cyber attack", "Computers are locked, a message asks for money, or accounts act strangely.",
  ["Take the machine off the internet", "Tell your leader or the tech team", "Change passwords from a different, clean machine", "Turn on two step sign in", "Restore from a backup, and report it"],
  ["Pay the ransom first", "Click the link in the warning", "Hide it because you are ashamed"]);
e("dam", "Dam failure", "A siren below a dam, or a roar upstream.",
  ["Go to high ground right away, on foot if you must", "Do not wait for more news", "Stay away from rivers and low roads", "Stay up there until officials say it is safe"],
  ["Drive along the river", "Stop to pack", "Go to the dam to look"]);
e("collapse", "Building collapse or explosion", "A loud boom, falling pieces, and dust.",
  ["Get under a strong table or desk", "When things stop falling, get out quickly and carefully", "Do not use elevators", "Cover your nose and mouth", "Move away from the building, and call 911"],
  ["Go back in for others without training", "Light a flame", "Stop on the stairs"]);
e("space", "Meteor or falling space debris", "A very bright flash in the sky. The blast may come a minute or more later.",
  ["Get away from windows at once. The blast wave comes after the light", "Get down, and cover your head", "Stay away from pieces on the ground", "Call 911 if you find some, and keep others away"],
  ["Run to the window to look", "Pick up a piece of a satellite", "Post a rumor"]);
e("famine", "Shortage of food or supplies", "Store shelves are empty for days.",
  ["Count what you have, and make a plan", "Share the food fairly, and eat what spoils first", "Find help: food banks, or call 211", "Keep drinking safe water", "Help the oldest and youngest first"],
  ["Hoard everything and tell nobody in the house", "Eat from cans that bulge or leak", "Steal from neighbors"]);
e("evacuate", "Order to evacuate", "Officials say to leave now.",
  ["Go right away, and follow the marked roads", "Take your go bag, medicine, phone, charger, and pets", "Shut off gas and water only if they tell you to", "Tell someone where you are going", "Call 211, or your local office, if you need a ride"],
  ["Wait for the last minute", "Take a short cut around a road block", "Leave a pet tied up"],
  "Many towns keep a list of people who need help to leave. Sign up now, not on the day.");
e("shelter", "Order to shelter in place", "Officials say to stay where you are.",
  ["Go inside, and bring family and pets in", "Lock doors, and close windows and vents", "Choose an inside room with few windows", "Take your kit, water, and radio", "Stay until you hear the all clear"],
  ["Go to pick up children at school, when the school is keeping them safe", "Go out to look around", "Keep the air conditioner on for a chemical cloud"]);

cat("ready", "Be ready", "What to do before anything happens.");
e("call911", "How to call 911", "Any time a life, a home or safety is in danger.",
  ["Stay calm, and say where you are first", "Say what happened", "Say who is hurt, and how many", "Answer the questions, and do what they tell you", "Stay on the line until they say you can hang up"],
  ["Hang up if you called by mistake, without saying so", "Call for fun", "Guess at your address"],
  "If you cannot talk, you can text 911 in many places. If you call by mistake, stay on and say so. Tell them if you are blind, and unlock the door if it is safe.");
e("kit", "Pack an emergency kit", "Do it on a good day, long before you need it.",
  ["Water: one gallon a day for each person, for several days", "Food that keeps, and a can opener you turn by hand", "A radio, a flashlight, and extra batteries", "A first aid kit, and your medicines", "A whistle, a mask, and tools to shut off gas and water", "Copies of papers, cash, chargers, and a change of clothes"],
  ["Pack only once, and never check it again", "Pack only things that need a plug", "Lock it in a place that nobody can find"],
  "Add what you need: a spare cane, hearing aid batteries, a braille display charger, food for a guide dog, and labels you can feel.");
e("plan", "Make a family plan", "Before trouble comes, everyone knows what to do.",
  ["Choose two meeting places: one by the house, one farther away", "Learn two ways out of every room", "Pick one person far away that everybody calls", "Write phone numbers on paper or in braille", "Practice the plan twice a year"],
  ["Keep the plan a secret", "Count on the internet alone", "Forget about the pets"]);
e("alerts", "Get the warnings", "Alerts give you minutes, and minutes save lives.",
  ["Turn on emergency alerts on your phone", "Sign up for your town's alerts", "Get a weather radio with a battery. It talks", "Learn the words: a watch means get ready, a warning means act now", "Test your smoke and carbon monoxide alarms every month"],
  ["Turn the alerts off because they are loud", "Wait for a neighbor to tell you", "Take the batteries for a toy"],
  "Alarms with a strobe light or a bed shaker wake people who cannot hear.");
return { CATS: CATS, LIST: LIST, BY: BY };
})();
if (typeof module !== "undefined") module.exports = MSE;
