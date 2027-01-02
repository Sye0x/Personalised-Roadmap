import assert from "node:assert/strict";
import { initial, monday, valid } from "../src/lib/state.js";
import * as adaptive from "../src/features/learning/pace.js";
import { makeReview } from "../src/features/review/review.js";
import { buildTree, connected, treeRows } from "../src/features/skills/tree.js";
{
  const day = "2027-01-06";
  let data = initial(monday(day));
  let graph = buildTree(data);
  assert.equal(graph.size, 24);
  assert.equal(graph.get("m2").state, "Locked");
  assert.equal(graph.get("m0").state, "Ready");
  assert.equal(graph.get("m0").parents.length, 0);
  assert(connected(graph, "m0", "children").has("m3"));
  assert.deepEqual(
    new Set(
      treeRows(graph, "m3")
        .flat()
        .map((n) => n.id),
    ),
    new Set(["m3", "m2", "m1", "m0"]),
  );
  const custom = "custom-cache";
  data = adaptive.patchSkill(data, custom, {
    name: "Redis caching",
    requires: ["m0", "m1"],
    draft: "hidden draft",
  });
  assert(valid(data));
  data = adaptive.patchSkill(data, "m0", { mask: 31, rating: 1 });
  data = adaptive.patchSkill(data, "m1", { mask: 15, rating: 5 });
  assert.equal(buildTree(data).get("m1").state, "In progress");
  assert.equal(buildTree(data).get(custom).state, "Locked");
  data = adaptive.patchSkill(data, "m1", { mask: 31 });
  assert.equal(buildTree(data).get(custom).state, "Ready");
  data = adaptive.patchSkill(data, custom, { mask: 31 });
  assert.equal(buildTree(data).get(custom).state, "Mastered");
  data = adaptive.patchSkill(data, "m3", { requires: [custom] });
  const backup = JSON.parse(JSON.stringify(data));
  assert(valid(backup));
  assert.equal(buildTree(backup).get("m3").state, "Ready");
  assert(!valid(adaptive.patchSkill(data, "m0", { requires: ["m3"] })));
  for (const requires of [
    ["m2"],
    ["m1", "m1"],
    ["m400"],
    null,
    ["custom-missing"],
    "m0",
    {},
  ]) {
    assert(!valid(adaptive.patchSkill(data, "m2", { requires })));
  }
  data = adaptive.patchSkill(data, "m0", { mask: 29 });
  assert.equal(buildTree(data).get("m3").state, "Locked");
  assert.equal(buildTree(data).get(custom).checks, 31);
  assert.equal(
    buildTree(adaptive.patchSkill(data, custom, { requires: [] })).get("m3")
      .state,
    "Ready",
  );
  const review = makeReview(data, day);
  assert(
    review.includes("Redis caching") &&
      review.includes("## Skill tree") &&
      !review.includes("hidden draft"),
  );
  for (const g of [graph, buildTree(data)]) {
    const seen = new Set();
    for (const row of treeRows(g)) {
      for (const n of row) assert(n.parents.every((p) => seen.has(p)));
      row.forEach((n) => seen.add(n.id));
    }
    assert.equal(seen.size, g.size);
  }
  console.log(
    "Passed: tree, selected paths, multiple prerequisites, unlocks, edits, cycles, backup and AI review",
  );
}
