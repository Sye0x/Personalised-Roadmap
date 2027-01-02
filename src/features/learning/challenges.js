import { customPlan } from "../../data/plan.js";
// [activity, duration in minutes, XP, resource, prerequisite, acceptance test, category]
const foundation = [
  [
    "Solve two medium array problems",
    45,
    20,
    0,
    "Arrays and hash maps",
    "Solve two unfamiliar problems and explain the time and space costs.",
    "DSA",
  ],
  [
    "Implement a hash table in C++",
    90,
    40,
    3,
    "Arrays and hash functions",
    "Test collisions, updating a key, deletion and resizing without using unordered_map.",
    "DSA",
  ],
  [
    "Compare PostgreSQL query plans",
    60,
    25,
    6,
    "SELECT, joins and basic indexes",
    "Compare EXPLAIN ANALYZE before and after adding an index to sample orders. Explain which plan wins.",
    "Backend",
  ],
  [
    "Watch an MIT algorithms lecture",
    60,
    15,
    2,
    "Big-O notation",
    "Choose a lecture on sorting. Reproduce the algorithm from memory and explain its bounds.",
    "DSA",
  ],
  [
    "Run a mock coding interview",
    45,
    30,
    1,
    "One solved array problem",
    "Record a timed solution to a new problem. Test edge cases and review your explanation.",
    "Career",
  ],
];
const topics = [
  [
    "Trace a slow Node endpoint",
    7,
    "Async JavaScript",
    "Compare blocking work with an asynchronous version. Record response times for both.",
  ],
  [
    "Reproduce an inventory race",
    6,
    "SQL transactions",
    "Run two buyers against one item. Add a constraint or lock and show that only one order succeeds.",
  ],
  [
    "Replay a payment request",
    6,
    "A local order API",
    "Send a duplicate request and verify exactly one ledger entry after a retry.",
  ],
  [
    "Trace a split HTTP request",
    10,
    "TCP sockets",
    "Send a header in multiple writes and verify the parser waits for the complete request.",
  ],
  [
    "Measure a thread pool",
    8,
    "A working HTTP server",
    "Compare one and four workers with the same load. Record throughput and errors.",
  ],
  [
    "Rehearse a failed deployment",
    17,
    "A container image",
    "Deploy a broken build locally, restore the previous version and verify a health check.",
  ],
  [
    "Test a failed message worker",
    20,
    "Queue acknowledgments",
    "Stop a consumer before acknowledgement. Show how redelivery avoids duplicate effects.",
  ],
  [
    "Handle a dropped connection",
    21,
    "Go channels or C++ threads",
    "Disconnect a client mid-command and verify other clients can still read a key.",
  ],
  [
    "Benchmark cache eviction",
    19,
    "Key expiry and capacity limits",
    "Replay one access trace under two eviction policies and explain the hit rates.",
  ],
  [
    "Explain a service failure",
    4,
    "A service you built",
    "Give a five-minute incident walkthrough with timeline, cause, mitigation and a regression test.",
  ],
  [
    "Publish a reproducible benchmark",
    15,
    "A working portfolio project",
    "Document input, environment, commands, results and one limitation.",
  ],
  [
    "Write a release checklist",
    18,
    "A feature ready for release",
    "Include tests, monitoring and rollback. Rehearse it on a staging build.",
  ],
  [
    "Investigate a slow query",
    6,
    "Logs and a SQL database",
    "Connect one slow request to its query plan and verify the fix with the same input.",
  ],
  [
    "Rehearse a schema migration",
    9,
    "Backups and table constraints",
    "Upgrade a local copy, check row counts, and restore and verify the original data.",
  ],
  [
    "Simulate a network partition",
    12,
    "Replication and timeouts",
    "Draw two replicas during a partition and predict the result of conflicting writes.",
  ],
  [
    "Estimate notification capacity",
    20,
    "Queue throughput",
    "Calculate peak jobs per second and how long workers need to drain a backlog.",
  ],
  [
    "Compare two implementations",
    16,
    "Two approaches to one problem",
    "Use the same tests and summarize speed, maintenance and which work you enjoyed.",
  ],
  [
    "Create a case study",
    15,
    "A project you can share",
    "Include a failure case, design decision, measured result and reproducible demo.",
  ],
  [
    "Rehearse a technical introduction",
    4,
    "A target job description",
    "Record a 90-second pitch with two examples linked to the role.",
  ],
  [
    "Compare two international paths",
    13,
    "A shortlist of roles or programs",
    "Verify eligibility on official pages and note cost, deadlines and any unresolved requirements.",
  ],
  [
    "Practice a timed interview",
    1,
    "Core graph techniques",
    "Explain, code and test one unfamiliar graph problem in 40 minutes, then review it.",
  ],
  [
    "Prepare an offer scorecard",
    4,
    "Your job criteria",
    "Compare two roles on pay, mentorship, hours and ownership. Flag unknowns.",
  ],
  [
    "Defend your best design",
    12,
    "One completed project",
    "Present a system diagram, two failure modes and what you would change at ten times the load.",
  ],
];
export const catalog = [
  foundation,
  ...topics.map(([title, link, need, test], i) => [
    [title, 60, 30, link, need, test, i >= 17 ? "Career" : "Project"],
    [
      "Teach it back: " + title,
      25,
      15,
      link,
      need,
      "Explain the idea without notes. Draw one example and name one trade-off.",
      "Review",
    ],
    [
      "Try a harder case: " + title,
      45,
      25,
      link,
      "The first exercise or equivalent practice",
      "Change a constraint in the first exercise, predict the result and verify it against evidence.",
      "Review",
    ],
  ]),
];
export const checks = [
  "I understand the main idea.",
  "I can apply it without AI assistance.",
  "I can explain it to another person.",
  "I can solve an unfamiliar example.",
  "I know the limitations and trade-offs.",
];
export const feelings = [
  "Lost",
  "Unsure",
  "Getting there",
  "Confident",
  "Very confident",
];
export const topicChallenges = (i) =>
  customPlan
    ? (customPlan.months[i]?.milestones || []).map((title) => [
        "Practice: " + title,
        45,
        25,
        null,
        customPlan.months[i].title,
        "Demonstrate the outcome without assistance and record what you learned.",
        "Review",
      ])
    : catalog[i] || [];
export const challenge = (id) => {
  if (typeof id !== "string" || !/^\d+-\d+$/.test(id)) return null;
  const [i, j] = id.split("-").map(Number);
  return topicChallenges(i)[j] || null;
};
export const reward = (t) => challenge(t.bonus)?.[2] || 10;
export const points = (d) =>
  Object.values(d.weeks)
    .flat()
    .reduce((n, t) => n + (t.done ? reward(t) : 0), 0) +
  d.goals.flat().filter((t) => t.done).length * 50;
export function validExtras(d, dateOK) {
  const within = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  const shape = (s) => s && within(s.mask, 31) && within(s.rating, 5);
  const journal = d.skills ?? {};
  return (
    typeof journal === "object" &&
    !Array.isArray(journal) &&
    Object.entries(journal).every(
      ([id, s]) =>
        /^(m(?:[0-9]|1[0-9]|2[0-3])|custom-[a-z0-9-]+)$/.test(id) &&
        shape(s) &&
        typeof s.name === "string" &&
        typeof s.draft === "string" &&
        Array.isArray(s.history) &&
        s.history.every(
          (h) => shape(h) && typeof h.text === "string" && dateOK(h.date),
        ),
    ) &&
    (d.rest === undefined || (Array.isArray(d.rest) && d.rest.every(dateOK)))
  );
}
