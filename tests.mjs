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
