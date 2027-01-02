import assert from "node:assert/strict";
import { shift, count, valid } from "../src/lib/state.js";
import { prepare, control } from "../src/features/focus/focus.js";
const w = "2026-12-28",
  start = Date.now();
import {
  ensureWeek,
  moveToday,
  overdue,
  startPlan,
  weekday,
  tasksOn,
} from "../src/features/planner/daily.js";
const first = "2026-12-30",
  next = "2026-12-31",
  following = "2027-01-04";
const fresh = startPlan(first);
assert.equal(weekday(first), 2);
assert.equal(overdue(fresh, first).length, 0);
assert.equal(tasksOn(fresh, first).length, 1);
const missed = overdue(fresh, next);
assert.equal(missed.length, 1);
const id = missed[0].task.id;
const same = moveToday(fresh, w, id, next);
assert.equal(tasksOn(same, next).length, 2);
assert.equal(same.weeks[w].length, fresh.weeks[w].length);
assert.equal(overdue(same, next).length, 0);
const timed = {
  ...same,
  timer: prepare(missed[0].task, w),
  sessions: [{ id, title: "Practice", end: start, full: false, ms: 15000 }],
};
const mondayPlan = ensureWeek(control(timed, "start", start), following);
const later = overdue(mondayPlan, following);
assert.equal(later[0].due, "2027-01-03");
assert.ok(later.every((v) => v.due < following));
const moved = moveToday(mondayPlan, w, id, following);
assert.equal(moved.timer.week, following);
assert.equal(moved.timer.until, mondayPlan.timer.until);
assert.deepEqual(moved.sessions, mondayPlan.sessions);
assert.ok(valid(JSON.parse(JSON.stringify(moved))));
assert.equal(
  tasksOn(moved, following).find((x) => x.id === id).carriedFrom,
  first,
);
assert.equal(moveToday(moved, w, id, following), moved);
assert.equal(
  Object.values(moved.weeks)
    .flat()
    .filter((t) => t.id === id).length,
  1,
);
assert.ok(!overdue(moved, following).some((v) => v.task.id === id));
const done = tasksOn(moved, following)[0];
done.done = following;
assert.equal(count(moved.weeks[following]), 1);
assert.equal(count(tasksOn(moved, following)), 1);
assert.equal(
  overdue(moved, shift(following, 1)).filter((v) => v.task.id === done.id)
    .length,
  0,
);
assert.equal(moveToday(moved, following, done.id, shift(following, 1)), moved);
assert.equal(overdue({ ...fresh, weeks: {} }, following).length, 0);
console.log(
  "Passed: daily & weekly totals, no pre-start backlog, latest missed first, carry across weeks, no duplicate XP, history and live timer preserved",
);
