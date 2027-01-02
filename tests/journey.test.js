import test from "node:test";
import assert from "node:assert/strict";
import { nextStep } from "../src/features/journey/next.js";
import { prepare } from "../src/features/focus/focus.js";
const w = "2027-01-04",
  today = "2027-01-05";
const task = { id: "task", title: "Practice", day: 1, time: 25, done: "" };
const plan = (...tasks) => ({ weeks: { [w]: tasks }, goals: [[{ done: "" }]] });
test("a running or paused timer comes first, then explicit completion", () => {
  const d = plan(task);
  assert.equal(nextStep(d, today).action, "pick");
  d.timer = { ...prepare(task, w), until: 1000 };
  assert.equal(nextStep(d, today).action, "focus");
  d.timer.until = 0;
  d.timer.left = 100;
  assert.equal(nextStep(d, today).action, "focus");
  d.timer.finished = true;
  assert.equal(nextStep(d, today).action, "finish");
  assert.equal(task.done, "");
  d.weeks[w] = [{ ...task, done: today }];
  assert.equal(nextStep(d, today).action, "pace");
  d.rest = [today];
  assert.equal(nextStep(d, today).title, "Recovery day");
});
test("today before backlog, then next date without writing weeks", () => {
  const d = plan({ ...task, day: 0 }, task, { ...task, day: 4 });
  assert.equal(nextStep(d, today).action, "pick");
  d.weeks[w].splice(1, 1);
  assert.equal(nextStep(d, today).action, "missed");
  d.weeks[w].shift();
  assert.equal(nextStep(d, today).day, "2027-01-08");
  const before = JSON.stringify(d);
  assert.equal(nextStep(d, "2026-12-15").action, "preview");
  assert.equal(JSON.stringify(d), before);
});
test("early tasks retain their week, completed timelines lead to review", () => {
  const d = plan();
  assert.equal(
    nextStep(d, today, [{ ...task, sourceWeek: "2027-01-11" }]).when,
    "2027-01-11",
  );
  assert.equal(nextStep(d, "2029-01-01").action, "review");
  d.goals[0][0].done = today;
  assert.equal(nextStep(d, today).action, "review");
});

test("the sample's partial first week only suggests work starting in January", () => {
  const day = "2026-12-29";
  const d = {
    ...plan(),
    weeks: { "2026-12-28": [{ ...task, id: "2026-12-28-1" }] },
  };
  assert.equal(nextStep(d, day).action, "preview");
  d.weeks["2026-12-28"].push(task);
  assert.equal(nextStep(d, day).action, "pick");
});
