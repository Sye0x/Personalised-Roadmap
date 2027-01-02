import assert from "node:assert/strict";
import { initial, valid } from "../src/lib/state.js";
const w = "2026-12-28";
import {
  control,
  prepare,
  left,
  clock,
  saveSession,
  spent,
  inProgress,
} from "../src/features/focus/focus.js";
const start = Date.now();
let plan = initial(w);
assert.equal(valid(plan), true);
const target = plan.weeks[w][1];
plan.timer = prepare(target, w);
assert.equal(plan.timer.until, 0);
assert.equal(plan.timer.left, 60000 * target.time);
assert.equal(clock(60000 * 90), "01:30:00");
assert.equal(clock(25000), "00:25");
assert.equal(clock(0), "00:00");
plan.timer = prepare(target, w, 25);
plan = control(plan, "start", start);
plan = JSON.parse(JSON.stringify(plan));
assert.equal(valid(plan), true);
assert.equal(left(plan.timer, start + 60000), 24 * 60000);
plan = control(plan, "pause", start + 60000);
assert.ok(inProgress(plan.timer));
assert.equal(left(plan.timer, start + 200000), 24 * 60000);
plan = control(plan, "start", start + 200000);
plan = control(plan, "save", start + 260000);
assert.equal(plan.sessions[0].ms, 120000);
assert.equal(spent(plan.sessions[0].ms), "2m");
assert.equal(plan.sessions[0].full, false);
assert.equal(plan.weeks[w][1].done, "");
plan = control(plan, "reset", start + 300000);
assert.equal(plan.timer.left, 25 * 60000);
plan = control(plan, "start", start + 300000);
plan = saveSession(plan, start + 4000000);
assert.equal(plan.sessions[0].ms, 1500000);
assert.equal(plan.sessions[0].end, start + 1800000);
assert.equal(plan.sessions[0].full, true);
assert.equal(saveSession(plan, start + 5000000).sessions.length, 2);
assert.equal(valid(JSON.parse(JSON.stringify(plan))), true);
assert.equal(valid({ ...plan, timer: {} }), false);
assert.equal(valid({ ...plan, sessions: [{}] }), false);
console.log(
  "Passed: planned time, custom length, reload, pause, resume, early finish, expiry, reset, no double logging, backup compatibility",
);
