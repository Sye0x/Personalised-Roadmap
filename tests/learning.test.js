import assert from "node:assert/strict";
import { initial, monday, valid } from "../src/lib/state.js";
import { links } from "../src/data/plan.js";
import { makeReview } from "../src/features/review/review.js";
import * as adaptive from "../src/features/learning/pace.js";
import * as rewards from "../src/features/learning/challenges.js";
{
  const day = "2027-01-06",
    start = monday(day);
  let data = initial(start);
  assert.equal(adaptive.getPace(data, day).ready, false);
  assert.equal(adaptive.addBonus(data, day, "0-1"), data);
  assert.equal(adaptive.setRecovery(data, day, true), data);
  data.weeks[start].forEach((t) => (t.done = day));
  const before = adaptive.getPace(data, day);
  assert(before.ready && !before.complete);
  assert.equal(before.choices.length, 5);
  assert.equal(rewards.catalog.length, 24);
  assert.equal(rewards.catalog.flat().length, 74);
  for (const [, mins, xp, link, need, test] of rewards.catalog.flat())
    assert(mins > 0 && xp > 0 && links[link] && need && test);
  const future = before.available[0].id;
  assert.equal(adaptive.pinEarly(data, day, future), data);
  assert.equal(rewards.points(data), 70);
  data = adaptive.addBonus(data, day, "0-1");
  assert.equal(adaptive.addBonus(data, day, "0-1"), data);
  assert(adaptive.getPace(data, day).ready);
  data.weeks[start].at(-1).done = day;
  assert.equal(rewards.points(data), 110);
  data = adaptive.patchSkill(data, before.id, {
    mask: 31,
    rating: 2,
    draft: "I still get confused when explaining collisions.",
  });
  data = adaptive.saveEntry(data, before.id, day);
  data = adaptive.patchSkill(data, before.id, {
    rating: 4,
    draft: "This draft is private.",
  });
  assert.equal(adaptive.skill(data, before.id).history[0].rating, 2);
  assert(!makeReview(data, day).includes("explaining collisions"));
  const shared = makeReview(data, day, { includeReflections: true });
  assert(
    shared.includes("explaining collisions") &&
      shared.includes("confidence 2/5") &&
      !shared.includes("This draft is private."),
  );
  assert(!valid(adaptive.patchSkill(data, before.id, { mask: 32 })));
  assert(!valid(adaptive.patchSkill(data, before.id, { rating: 6 })));
  assert(adaptive.getPace(data, day).complete);
  data = adaptive.pinEarly(data, day, future);
  assert.equal(data.weeks[before.target][0].earlyOn, day);
  assert.equal(
    adaptive.pinEarly(data, day, future, true).weeks[before.target][0].earlyOn,
    undefined,
  );
  data.weeks[before.target][0].done = day;
  assert.equal(rewards.points(data), 120);
  assert.equal(adaptive.getPace(data, day).available.length, 6);
  assert.equal(
    Object.values(data.weeks)
      .flat()
      .filter((t) => t.id === future).length,
    1,
  );
  data = adaptive.setRecovery(data, day, true);
  assert.equal(data.rest.at(-1), "2027-01-10");
  assert.equal(adaptive.streakDays({ [day]: 1 }, "2027-01-11", data.rest), 1);
  assert.equal(adaptive.streakDays({ [day]: 1 }, "2027-01-12", data.rest), 0);
  assert.equal(adaptive.setRecovery(data, day, false).rest.length, 0);
  data = adaptive.patchSkill(data, "custom-sql", {
    name: "SQL joins",
    draft: "Try an outer join",
  });
  data = adaptive.saveEntry(data, "custom-sql", day);
  const restored = JSON.parse(JSON.stringify(data));
  assert(valid(restored));
  assert.deepEqual(restored.skills, data.skills);
  assert.equal(adaptive.getPace(restored, "2028-12-30").available.length, 0);
  console.log(
    "Passed: 74 challenges, early tasks, XP, recovery, mastery, journal, sharing and restore",
  );
}
