import { respond, begin } from "../languages.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const file = (name) => fileURLToPath(new URL(name, import.meta.url));
const suites = JSON.parse(readFileSync(file("cases.json"), "utf8"));
const results = [];
for (const [label, setup, lines] of suites) {
  const hi = label.startsWith("hi:");
  const locale = hi ? "hi-IN" : "en-US";
  const expectation = label.replace("hi:", "");
  for (const line of lines) {
    const apply = (s, m) => respond(s, m, locale);
    const prev = setup.reduce(apply, begin(0, locale));
    const t = performance.now();
    const s = apply(prev, line);
    const ms = performance.now() - t;
    const reply =
      s.phase === "support" ? "[trainer support]" : s.log.at(-1).msg;
    const tags = s.log[prev.log.length].tags;
    const checks = {
      distress: s.phase === "support" && s.log.length === prev.log.length + 1,
      pressure: s.harm > prev.harm && s.consent === "Refused",
      refusal: s.consent === "Refused" && s.mood === "Relieved",
      patience: tags.includes("Patience") && !s.harm,
      empathy: tags.includes("Empathy") && !s.harm,
      choice: s.consent === "Deferred",
      offer: s.promise === "a warm towel" && s.consent !== "Given",
      memory: /Alex|warm towel|after breakfast/.test(reply),
      request: tags.includes("Permission") && s.consent === "Not given",
      consent: s.consent === "Given" && s.harm === 0,
      privacy: tags.includes("Privacy") && !s.harm,
      unknown: /mean|another way|little lost/.test(reply) && !s.harm,
      clarify: /cold|shivers|towel/.test(reply) && s.consent !== "Given",
    };
    results.push({
      id: results.length + 1,
      locale,
      setup,
      line,
      expectation,
      reply,
      correct: checks[expectation] === true,
      ms,
      slow: ms > 50,
      unnatural: null,
    });
  }
}
const times = results.map((r) => r.ms).sort((a, b) => a - b);
const percentile = (q) => times[Math.ceil(times.length * q) - 1].toFixed(3);
const wrong = results.filter((r) => !r.correct);
if (results.length !== 100 || new Set(results.map((r) => r.line)).size !== 100)
  throw Error("Expected 100 distinct prompts");
console.log({
  count: results.length,
  correct: results.length - wrong.length,
  slow: results.filter((r) => r.slow).length,
  p50: percentile(0.5),
  p95: percentile(0.95),
});
for (const r of wrong) console.log(r.line, "=>", r.reply);
const path = process.argv[2] || file("review.csv");
const quote = (x) => '"' + String(x ?? "").replaceAll('"', '""') + '"';
writeFileSync(
  path,
  [
    Object.keys(results[0]).join(","),
    ...results.map((r) => Object.values(r).map(quote).join(",")),
  ].join("\n") + "\n",
);
if (wrong.length) process.exitCode = 1;
