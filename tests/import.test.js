import assert from "node:assert/strict";
import {
  example,
  parseRoadmap,
  profileSchema,
  aiPrompt,
} from "../src/features/onboarding/schema.js";
import { configurePlan, months, endDate, phases } from "../src/data/plan.js";
import { initial, index, week, monday, valid } from "../src/lib/state.js";
import { getPace } from "../src/features/learning/pace.js";
import { buildTree } from "../src/features/skills/tree.js";
import { makeReview } from "../src/features/review/review.js";
const profile = {
  name: "Alex",
  goal: "Become an illustrator",
  hours: 3,
  start: "2027-03",
  id: "test-roadmap",
  roadmap: parseRoadmap(JSON.stringify(example)),
};
assert.equal(profileSchema.safeParse(profile).success, true);
assert.equal(
  profileSchema.safeParse({ ...profile, name: " ", hours: 0 }).success,
  false,
);
assert.ok(aiPrompt(profile).includes("Become an illustrator"));
assert.deepEqual(
  parseRoadmap(
    "\x60\x60\x60json\n" + JSON.stringify(example) + "\n\x60\x60\x60",
  ),
  example,
);
for (const mutate of [
  (p) => (p.months[0].requires = [0]),
  (p) => (p.months[1].requires = [2]),
  (p) => (p.months[0].weeklyTasks[0].minutes = 0),
  (p) => (p.months[0].weeklyTasks[0].day = 7),
  (p) => (p.projects[0].months = [2]),
  (p) => (p.months[0].resources[0].url = "javascript:alert(1)"),
  (p) => (p.months[1].title = p.months[0].title),
  (p) => (p.title = "  "),
  (p) => (p.other = "unknown"),
]) {
  const bad = structuredClone(example);
  mutate(bad);
  assert.throws(() => parseRoadmap(JSON.stringify(bad)));
}
assert.throws(() => parseRoadmap("not json"));
configurePlan(profile);
assert.equal(months.length, 2);
assert.equal(phases.length, 2);
assert.equal(endDate, "2027-04-30");
assert.equal(index("2027-04-15"), 1);
assert.equal(week("2027-02-22").length, 0);
assert.equal(week("2027-05-03").length, 0);
const w = monday("2027-03-02"),
  d = initial(w);
assert.equal(d.goals.length, 3);
assert.equal(d.projects.length, 1);
assert.equal(d.weeks[w][0].title, "Practice gesture drawing");
assert.ok(valid(d));
assert.equal(valid({ ...d, profileId: "wrong" }), false);
assert.deepEqual(buildTree(d).get("m1").parents, ["m0"]);
assert.ok(getPace(d, "2027-03-02").choices.length > 0);
assert.ok(makeReview(d, "2027-03-02").includes("Become an illustrator"));
assert.ok(!makeReview(d, "2027-03-02").includes("Pakistan"));
configurePlan(null);
assert.equal(months.length, 24);
console.log(
  "Passed: custom plan validation, date boundaries, weekly tasks, prerequisites, backup identity, challenges and AI review.",
);
