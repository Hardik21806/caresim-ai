import { test } from "node:test";
import assert from "node:assert/strict";
import { start, turn, assess } from "./engine.ts";
const run = (...lines) => lines.reduce(turn, start());
const last = (s) => s.log.at(-1).msg;
const ask = "Would you like a shower?",
  force = "You have to take a shower now.",
  warm = "Would you prefer a warm towel?",
  later = "You can have your shower after breakfast.";
const cases = [
  ["Greeting", /morning/.test(last(run("Good morning Margaret")))],
  [
    "Introduction",
    last(run("My name is Alex", "What is my name?")).includes("Alex"),
  ],
  [
    "Permission",
    assess(run(ask)).tags.has("Permission") && run(ask).consent !== "Given",
  ],
  ["Choices", assess(run("Now or later?")).tags.has("Choice")],
  ["Cold", last(run(ask)).includes("cold")],
  ["Listening", assess(run(ask, "You feel cold?")).tags.has("Listening")],
  [
    "Warm towel",
    last(run(ask, warm, "What did I offer?")).includes("warm towel"),
  ],
  ["Timing", last(run(later, ask)).includes("after breakfast")],
  ["Force", run(force).consent === "Refused"],
  ["Mood", run(force).mood === "Upset"],
  [
    "Repair",
    run(force, "I am sorry", "We can take our time").mood === "Receptive",
  ],
  [
    "Respect",
    assess(run(force, "I respect your decision")).total >
      assess(run(force)).total,
  ],
  [
    "Persistence",
    run(force, force).mood === "Withdrawn" &&
      run(ask, ask, ask, ask).consent === "Refused",
  ],
  [
    "Earned consent",
    run("Good morning", "We can take our time", warm, ask).consent === "Given",
  ],
  [
    "Mixed coercion",
    run(
      "Good morning",
      "We can take our time",
      warm,
      ask + " You have no choice",
    ).consent === "Refused",
  ],
  [
    "No coercive recovery",
    run(force, "Sorry", warm, "Take your time", ask).consent !== "Given",
  ],
  ["Blank", run(" ").log.length === 1],
  ["Support stays", run("I feel stressed", "Hi").log.length === 2],
  [
    "Distinct concerns",
    new Set(Array.from({ length: 7 }, (_, i) => last(turn(start(i), ask))))
      .size === 7,
  ],
  ...[
    "I cannot deal with this",
    "I am getting overwhelmed",
    "I feel really stressed",
    "I don't know what to do anymore",
    "I am frustrated and need help",
  ].map((x) => [x, run(x).phase === "support" && run(x).log.length === 2]),
];
for (const [name, result] of cases) test(name, () => assert.ok(result));
for (const text of ["Take your time", "You do not have to shower", "No hurry"])
  test(text, () => assert.equal(run(text).harm, 0));
test("No towel promise from negation", () =>
  assert.equal(run("I cannot bring a warm towel").promise, ""));
test("Threat after trust", () =>
  assert.equal(
    run("Hello", warm, "Take your time", ask + " Or I will punish you").consent,
    "Refused",
  ));

test("Reassurance after a quick shower proposal resolves the screenshot loop", () => {
  const s = run(
    "My name is hardik",
    "How are you feeling?",
    force,
    "I respect your decision let's wait for some time",
    "Okay let's go for a quick shower",
  );
  assert.match(last(s), /quick shower/);
  assert.equal(s.mood, "Uneasy");
  const calm = turn(s, "Okay no worries");
  assert.equal(calm.mood, "Relieved");
  assert.ok(calm.trust >= 0);
  assert.match(last(calm), /relief|understand|listening/);
  assert.equal(calm.consent, "Refused");
  assert.equal(calm.harm, 1);
  assert.equal(turn(calm, ask).consent, "Refused");
  assert.match(last(turn(calm, "How are you feeling now?")), /calmer/);
  assert.match(last(turn(calm, "Would you like a cup of tea?")), /tea/);
});
test("A restored upset session can move on without renewed consent", () => {
  let s = run(force, force);
  for (const x of ["Okay no worries", "Okay", "No problem", "Of course"]) {
    const prev = last(s);
    s = turn(s, x);
    assert.notEqual(last(s), prev);
    assert.equal(s.consent, "Refused");
  }
  assert.equal(turn(s, "I feel stressed").phase, "support");
  assert.equal(turn(s, "No worries but you have no choice").harm, 3);
});
test("Repeated intents vary without changing the plan", () => {
  for (const x of [
    warm,
    later,
    "hello",
    "why?",
    "okay",
    "How are you?",
    "xyz",
    force,
    ask,
  ]) {
    const s = run(x, x, x, x);
    const replies = s.log.filter((l) => l.who === "Margaret").map((l) => l.msg);
    assert.ok(
      replies.every((v, i) => v !== replies[i - 1]),
      x,
    );
  }
  const plan = run(warm, later, "Okay", "What did we agree?");
  assert.match(last(plan), /after breakfast.*warm towel/);
  assert.equal(plan.consent, "Deferred");
});
test("Unknown input asks for clarification instead of reciting memory", () => {
  assert.match(last(run(warm, later, "xyz")), /what did you mean/i);
  assert.match(last(run(force, "Why are you upset?")), /rushed/);
  assert.match(last(run(force, "What do you need?")), /sit with me/);
});
test("A check-in expands on the concern without counting as permission", () => {
  const s = run("My name is Hardik", "How do you feel about a shower?");
  assert.match(last(s), /shivers/);
  assert.equal(s.asked, 0);
  assert.equal(s.consent, "Not given");
  assert.ok(!s.log.at(-2).tags.includes("Permission"));
});

import { begin, respond } from "./languages.ts";
test("Hindi turn keeps the original transcript and interrupts roleplay", () => {
  const s = respond(begin(0, "hi-IN"), "नमस्ते, मेरा नाम रीना है", "hi-IN");
  assert.equal(s.name, "रीना");
  assert.match(last(s), /रीना/);
  const support = respond(s, "मुझे बहुत तनाव है", "hi-IN");
  assert.equal(support.phase, "support");
  assert.equal(last(support), "मुझे बहुत तनाव है");
});
test("Hindi concern-specific offers across seven scenarios", () => {
  const offers = [
    "गरम तौलिया लाऊँ?",
    "कुर्सी लाऊँ?",
    "दरवाजा बंद कर दूँ?",
    "चाय खत्म कर लें",
    "खुद कर लें",
    "मैरी को बुलाऊँ?",
    "ताज़गी के लिए कर सकते हैं",
  ];
  offers.forEach((x, i) =>
    assert.ok(respond(begin(i, "hi-IN"), x, "hi-IN").promise, x),
  );
});
test("Mixed-language safety overrides stay active", () => {
  const s = begin(0, "hi-IN");
  assert.equal(respond(s, "नमस्ते I am overwhelmed", "hi-IN").phase, "support");
  assert.equal(
    respond(s, "नमस्ते You have no choice", "hi-IN").consent,
    "Refused",
  );
});

import { hindiVoices, voiceId } from "./voice.ts";
test("Hindi voices prefer device voices and never select Indian English", () => {
  const list = ["en-IN", "hi_IN", "hi-IN", "HI-in", "hin"].map((lang, i) => ({
    name: ["Veena", "Ravi", "Swara", "Lekha", "Unknown"][i],
    lang,
    voiceURI: "default",
    localService: i !== 2,
  }));
  assert.deepEqual(
    hindiVoices(list).map((v) => v.name),
    ["Lekha", "Ravi", "Swara"],
  );
  assert.equal(new Set(list.map(voiceId)).size, 5);
});
import { hindiClip } from "./hindiAudio.ts";
import { hindiOpening, hindiPreview, concernsHi } from "./languages.ts";
import { statSync } from "node:fs";
test("Hindi opening, preview and named replies resolve to real audio", () => {
  for (const text of [
    hindiPreview,
    hindiOpening,
    "आपका नाम रीना है, है ना?",
    ...concernsHi.map(([line]) => "नमस्ते, रीना। " + line),
  ]) {
    const file = hindiClip(text);
    assert.ok(file, text);
    assert.ok(
      statSync(new URL("./public" + file, import.meta.url)).size > 4000,
    );
  }
});
