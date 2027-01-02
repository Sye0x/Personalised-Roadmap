import assert from "node:assert/strict";
import {
  week,
  monday,
  initial,
  valid,
  shift,
  count,
  pct,
  index,
} from "../src/lib/state.js";
let w = "2026-12-28",
  d = initial(w);
for (let k = 0; k < 106; k++) {
  let t = shift(w, 7 * k);
  assert.equal(monday(shift(t, 6)), t);
  let a = week(t);
  assert.equal(a.length, 7);
  assert.ok(a.every((b) => b.title && !b.title.includes("undefined")));
  d.weeks[t] = a;
}
assert.equal(index("2028-12-31"), 23);
d.weeks[w][0].done = w;
assert.equal(pct(d.weeks[w]), 14);
assert.equal(count(d.weeks[w]), 1);
assert.equal(valid(JSON.parse(JSON.stringify(d))), true);
assert.equal(valid({ version: 1 }), false);
console.log("Passed: 106 weeks, dates, progress, backups, malformed data");
import { links, phaseLinks, prompts } from "../src/data/plan.js";
assert.equal(links.length, 24);
assert.equal(prompts.length, links.length);
assert.ok(phaseLinks.every((a) => a.every((k) => !!links[k])));
