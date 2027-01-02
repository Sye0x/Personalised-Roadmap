import test from "node:test";
import assert from "node:assert/strict";
import {
  profileSchema,
  onboardingProfileSchema,
  timelineEndMonth,
  aiPrompt,
  parseRoadmap,
  example,
} from "../src/features/onboarding/schema.js";
const base = { name: "Alex", goal: "Learn chess", hours: 4, start: "2027-11" };
test("accepts existing profiles without duration while requiring it on onboarding", () => {
  assert.ok(profileSchema.safeParse(base).success);
  assert.equal(onboardingProfileSchema.safeParse(base).success, false);
  assert.equal(
    onboardingProfileSchema.parse({ ...base, duration: "3" }).duration,
    3,
  );
  for (const duration of ["", 0, 25, -1, 1.5, "abc"])
    assert.equal(
      onboardingProfileSchema.safeParse({ ...base, duration }).success,
      false,
    );
  for (const duration of [1, 24])
    assert.ok(onboardingProfileSchema.safeParse({ ...base, duration }).success);
});
test("timeline is inclusive and crosses year boundaries", () => {
  assert.equal(timelineEndMonth("2027-11", 3), "2028-01");
  assert.equal(timelineEndMonth("2027-11", 1), "2027-11");
  assert.equal(timelineEndMonth("2027-11", 24), "2029-10");
  assert.equal(timelineEndMonth("2027-00", 3), null);
  assert.equal(timelineEndMonth("2027-11", 0), null);
});
test("prompt and import agree with requested duration without breaking old imports", () => {
  const p = aiPrompt({ ...base, duration: 3 });
  assert.match(p, /EXACTLY 3 monthly stages/);
  assert.match(p, /2028-01/);
  assert.match(aiPrompt(base), /Use 1–24 monthly stages/);
  const raw = JSON.stringify(example);
  assert.deepEqual(parseRoadmap(raw), example);
  assert.deepEqual(parseRoadmap(raw, 2), example);
  assert.throws(() => parseRoadmap(raw, 3), /Timeline mismatch/);
});
