import test from "node:test";
import assert from "node:assert/strict";
import {
  migrate,
  assess,
  finish,
  nextAction,
  reschedule,
  remaining,
  practice,
} from "../src/features/journey/progression.js";
import { initial, week, valid, monday } from "../src/lib/state.js";
import { configurePlan } from "../src/data/plan.js";
import { example } from "../src/features/onboarding/schema.js";
import { prepare } from "../src/features/focus/focus.js";
const today = "2027-03-01",
  w = monday(today);
configurePlan({
  name: "Alex",
  id: "test",
  start: "2027-03",
  hours: 4,
  roadmap: example,
});
function create() {
  return migrate(initial(w), today);
}
test("preserves existing progress and rejects malformed new state", () => {
  const old = initial(w);
  old.weeks[w][0].done = today;
  const d = migrate(old, today, true);
  assert.ok(valid(d));
  assert.deepEqual(old.weeks, d.weeks);
  assert.equal(migrate(d, today), d);
  assert.equal(valid({ ...d, flow: { ...d.flow, active: 5 } }), false);
});
test("active stage can run ahead or behind calendar", () => {
  const d = create();
  assert.equal(week("2027-04-05", d.flow)[0].stage, 0);
  d.flow.active = 1;
  assert.equal(week(w, d.flow)[0].stage, 1);
});
test("review, assessment, final confirmation, reopen a milestone", () => {
  let d = create();
  assert.equal(nextAction(d, today).action, "intro");
  d.flow.seen = [0];
  d.weeks[w].forEach((t) => (t.done = today));
  assert.equal(nextAction(d, today).action, "weekly");
  d.flow.reviews[w] = { date: today, load: "Comfortable", rating: 4, note: "" };
  d.goals[0].forEach((t) => (t.done = today));
  assert.equal(nextAction(d, today).action, "assess");
  const entry = { rating: 3, note: "", evidence: "", outcome: "Needs review" };
  d = assess(d, 0, today, entry);
  assert.equal(d.flow.active, 1);
  d.goals[1].forEach((t) => (t.done = today));
  d = assess(d, 1, today, entry);
  assert.equal(nextAction(d, today).action, "final");
  assert.equal(finish(d, today, ""), d);
  d.goals.at(-1).forEach((t) => (t.done = today));
  const result = finish(d, today, "Learned a lot");
  assert.equal(result.flow.status, "completed");
  assert.ok(valid(JSON.parse(JSON.stringify(result))));
  d.goals[0][0].done = "";
  assert.deepEqual(remaining(d), [0]);
});
test("timer, deadline and pause take precedence over routine work", () => {
  const d = create();
  d.timer = { ...prepare(d.weeks[w][0], w), until: 500 };
  assert.equal(nextAction(d, today).action, "focus");
  delete d.timer;
  assert.equal(nextAction(d, "2028-01-01").action, "schedule");
  d.flow.status = "paused";
  assert.equal(nextAction(d, today).action, "resume");
});
test("rebuilding keeps task identity, history and budget", () => {
  let d = practice(create(), today, 0, "Practice");
  d.weeks[w][0].done = today;
  const next = reschedule(d, "2027-03-05", 1, "2027-03-31");
  assert.deepEqual(
    Object.values(next.weeks)
      .flat()
      .map((t) => t.id)
      .sort(),
    d.weeks[w].map((t) => t.id).sort(),
  );
  assert.ok(valid(next));
  assert.equal(next.weeks[w][0].done, today);
});
