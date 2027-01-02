import { validJourney } from "../features/journey/validation.js";
import { buildTree } from "../features/skills/tree.js";
import { challenge, validExtras } from "../features/learning/challenges.js";
import { validFocus } from "../features/focus/focus.js";
import {
  months,
  advice,
  customPlan,
  startMonth,
  endDate,
  activeProfile,
} from "../data/plan.js";
export const date = (d) => new Date(d + "T12:00:00");
export const key = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function shift(d, n) {
  const x = date(d);
  x.setDate(x.getDate() + n);
  return key(x);
}
export const monday = (d) => shift(d, -((date(d).getDay() + 6) % 7));
export const index = (d) =>
  Math.min(
    months.length - 1,
    Math.max(
      0,
      (date(d).getFullYear() - Number(startMonth.slice(0, 4))) * 12 +
        date(d).getMonth() -
        Number(startMonth.slice(5)) +
        1,
    ),
  );
export const categories = [
  "DSA",
  "Backend",
  "Project",
  "Career",
  "Review",
  "Systems",
  "Personal",
];
export function week(w, flow, sampleStage) {
  if (flow) {
    const stage = flow.active;
    const templates =
      customPlan?.months[stage].weeklyTasks ||
      week(w, undefined, stage).map((t) => ({
        ...t,
        minutes: t.time,
        category: t.cat,
      }));
    const slots = activeProfile?.days?.map(Number) || [];
    let budget = flow.hours * 60;
    const total = templates.reduce((sum, t) => sum + t.minutes, 0);
    // Rotate the first task on tight budgets so later objectives still get practice.
    const offset =
      total > budget
        ? Math.abs(Math.floor(Date.parse(w) / 604800000)) % templates.length
        : 0;
    const result = [];
    for (let k = 0; k < templates.length; k++) {
      const j = (k + offset) % templates.length,
        t = templates[j];
      const day =
        slots.length && !slots.includes(t.day)
          ? slots[j % slots.length]
          : t.day;
      const due = shift(w, day);
      if (due < startMonth + "-01" || due > flow.deadline || budget <= 0)
        continue;
      const time = Math.min(t.minutes, budget);
      result.push({
        id: w + "-s" + stage + "-" + j,
        stage,
        day,
        time,
        cat: t.category,
        title: t.title,
        done: "",
        objective: t.objective,
        criteria: t.criteria,
        milestone: t.milestone,
      });
      budget -= time;
    }
    return result.sort((a, b) => a.day - b.day);
  }
  if (customPlan) {
    return Array.from({ length: 7 }, (_, day) => {
      const due = shift(w, day);
      if (due < startMonth + "-01" || due > endDate) return [];
      return customPlan.months[index(due)].weeklyTasks
        .filter((t) => t.day === day)
        .map((t, j) => ({
          id: w + "-" + day + "-" + j,
          stage: index(due),
          objective: t.objective,
          criteria: t.criteria,
          milestone: t.milestone,
          title: t.title,
          cat: t.category,
          time: t.minutes,
          day,
          done: "",
        }));
    }).flat();
  }
  const i = sampleStage ?? index(shift(w, 3)),
    m = months[i],
    n =
      w < "2027-01-01" ? 0 : Math.floor((date(shift(w, 3)).getDate() - 1) / 7);
  const topic = [
    "arrays & hashing",
    "two pointers",
    "strings & maps",
    "sliding windows",
    "array review",
  ];
  const plan = [
    [
      i === 0
        ? "Solve 3 problems on " + topic[n]
        : i < 6
          ? "Solve 6 C++ problems from your current topic"
          : "Review 2 interview problems in C++",
      0,
      60,
    ],
    [
      i === 0
        ? [
            "Practice SQL joins and aggregates",
            "Write a sales report with GROUP BY",
            "Test a query with missing orders",
            "Review subqueries and indexes",
            "Refactor your slowest query",
          ][n]
        : m[1],
      1,
      90,
    ],
    [i === 0 ? "Trace the lifecycle of an HTTP request" : m[2], 5, 90],
    [
      i === 0
        ? "Design the order processing schema"
        : m[3] || "Build a small demo for " + m[1],
      2,
      90,
    ],
    ["Apply to 3 software engineering roles", 3, 60],
    [
      i === 0
        ? "Build and test an order API endpoint"
        : "Complete one project milestone for " + m[1],
      2,
      180,
    ],
    ["Review the week and plan your next steps", 4, 60],
  ];
  return plan.map(([title, c, time], j) => ({
    id: w + "-" + j,
    title,
    cat: categories[c],
    time,
    day: j,
    done: "",
  }));
}
export function initial(w) {
  return {
    version: 1,
    ...(customPlan ? { profileId: activeProfile.id } : {}),
    weeks: { [w]: week(w) },
    goals: months
      .map((m, i) =>
        m
          .slice(2)
          .map((title, j) => ({ id: "m" + i + "-" + j, title, done: "" })),
      )
      .concat([
        (customPlan
          ? customPlan.goals
          : [
              "Move into a better-paid role with backend ownership",
              "Independently design, deploy and maintain a production service",
              "Qualify for remote or relocation interviews",
              "Compare funded master’s options with employment offers",
            ]
        ).map((title, i) => ({ title, id: "y" + i, done: "" })),
      ]),
    projects: customPlan
      ? customPlan.projects.map((p, i) => ({
          id: "p" + i,
          title: p.title,
          body: p.body,
        }))
      : [
          {
            title: "Order processing system",
            id: "orders",
            body: "TypeScript, PostgreSQL, Redis and RabbitMQ · 6–8 weeks. Extend your personal sales system. Make payments safe to retry, protect inventory under concurrency and measure performance under load.",
          },
          {
            title: "Multithreaded HTTP server",
            id: "server",
            body: "C++ · 4–6 weeks. Parse requests, serve static files, log failures and use a thread pool. Compare throughput and latency before and after adding concurrency.",
          },
          {
            title: "Redis-like key-value store",
            id: "kv",
            body: "Go or C++ · 4–6 weeks. Build a TCP server with GET, SET and DELETE, then add TTL, concurrent connections, persistence, LRU eviction and benchmarks.",
          },
        ],
    notes: advice.map(([title, body], i) => ({ id: "a" + i, title, body })),
  };
}
export const count = (a) => a.filter((t) => t.done).length;
export const pct = (a) =>
  a.length ? Math.round((count(a) * 100) / a.length) : 0;
export function valid(d) {
  const str = (x) => typeof x === "string",
    dateOK = (x) => str(x) && /^\d{4}-\d\d-\d\d$/.test(x) && key(date(x)) === x;
  const item = (t) =>
    t && str(t.id) && str(t.title) && (t.done === "" || dateOK(t.done));
  return (
    d?.version === 1 &&
    validJourney(d.flow, months.length, dateOK) &&
    (customPlan ? d.profileId === activeProfile.id : !d.profileId) &&
    validFocus(d) &&
    validExtras(d, dateOK) &&
    !!buildTree(d) &&
    Object.keys(d.skills || {}).every(
      (id) => id.startsWith("custom-") || Number(id.slice(1)) < months.length,
    ) &&
    Array.isArray(d.goals) &&
    d.goals.length === months.length + 1 &&
    d.goals.every((a) => Array.isArray(a) && a.every(item)) &&
    Array.isArray(d.projects) &&
    d.projects.every(
      (t) =>
        t &&
        str(t.title) &&
        str(t.id) &&
        str(t.body) &&
        (t.repository === undefined || str(t.repository)),
    ) &&
    Array.isArray(d.notes) &&
    d.notes.every(
      (t) =>
        t &&
        str(t.title) &&
        str(t.id) &&
        str(t.body) &&
        (t.repository === undefined || str(t.repository)),
    ) &&
    d.weeks &&
    typeof d.weeks === "object" &&
    !Array.isArray(d.weeks) &&
    Object.entries(d.weeks).every(
      ([w, a]) =>
        dateOK(w) &&
        monday(w) === w &&
        Array.isArray(a) &&
        a.every(
          (t) =>
            item(t) &&
            (t.stage === undefined ||
              (Number.isInteger(t.stage) &&
                t.stage >= 0 &&
                t.stage < months.length)) &&
            ["objective", "criteria", "note"].every(
              (k) => t[k] === undefined || str(t[k]),
            ) &&
            (t.bonus === undefined || !!challenge(t.bonus)) &&
            (t.earlyOn === undefined || dateOK(t.earlyOn)) &&
            categories.includes(t.cat) &&
            Number.isInteger(t.day) &&
            t.day >= 0 &&
            t.day <= 6 &&
            Number.isInteger(t.time) &&
            t.time > 0,
        ),
    )
  );
}
