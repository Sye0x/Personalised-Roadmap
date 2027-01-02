import assert from "node:assert/strict";
import { initial, monday, valid } from "../src/lib/state.js";
import { makeReview } from "../src/features/review/review.js";
const sampleDate = "2027-01-06";
const base = initial(monday(sampleDate));
const empty = makeReview(base, sampleDate);
assert.ok(empty.includes("0 XP, level 1."));
assert.ok(
  empty.includes("## Completed tasks · most recent first\n- None recorded."),
);
assert.equal(
  (
    empty.match(
      /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) 202[78] — /g,
    ) || []
  ).length,
  24,
);
const records = base.weeks[monday(sampleDate)];
records[0].done = "2027-01-04";
records[0].title = "Finished task evidence";
records[1].title = "Write a retry test";
records[2].title = "Current activity";
records[2].carriedFrom = "2026-12-31";
base.projects[0].title = "New project brief";
base.goals[0][0].done = "2027-01-04";
base.goals[24][1].done = "2026-12-27";
base.notes.unshift({
  id: "private",
  title: "Personal reminder",
  body: "secret-example",
});
base.sessions = [
  {
    id: records[1].id,
    title: records[1].title,
    ms: 25 * 60000,
    end: new Date("2027-01-05T16:00:00").getTime(),
    full: true,
  },
];
const saved = JSON.stringify(base);
const uploaded = JSON.parse(saved);
assert.ok(valid(uploaded));
const prompt = makeReview(uploaded, sampleDate, {
  question: "What should I defer?",
  imported: true,
});
for (const term of [
  "selected backup",
  "What should I defer?",
  '2027-01-04 · "Finished task evidence"',
  "110 XP, level 2",
  "1 task completed, 1 milestone completed, 25m logged",
  "0 tasks completed, 1 milestone completed",
  '"New project brief"',
  '"Current activity"',
  '"Write a retry test" · 25m logged',
  'moved from "2026-12-31"',
  "## Missed work · 1 open",
  "[x] 2027-01-04",
  "[x] 2026-12-27",
])
  assert.ok(prompt.includes(term), term);
assert.ok(!prompt.includes("secret-example"));
assert.ok(!prompt.includes("Personal reminder"));
assert.ok(
  makeReview(uploaded, sampleDate, { includeNotes: true }).includes(
    "secret-example",
  ),
);
assert.equal(JSON.stringify(uploaded), saved);
assert.ok(makeReview(base, "2026-12-28").includes("Before the roadmap"));
assert.ok(makeReview(base, "2029-01-01").includes("After the planned end"));
console.log(
  "Passed: empty and imported snapshots, notes opt-in, recent vs prior work, project edits, roadmap dates, XP, session totals and no mutation",
);
