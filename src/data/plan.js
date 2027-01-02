export let phases = [
  "Engineering foundations",
  "Reliable backends",
  "Systems & networking",
  "Cloud & deployment",
  "Scalable services",
  "Interview readiness",
  "Production ownership",
  "System design",
  "International applications",
  "Career review",
];
export let months = [
  [
    0,
    "Algorithms & SQL",
    "Solve arrays, strings, hash maps and two pointers in C++",
    "Write joins and aggregates for order reports",
    "Trace an HTTP request through Express to SQL",
  ],
  [
    0,
    "Backend fundamentals",
    "Practice sliding windows, stacks, queues and binary search",
    "Compare query plans before and after indexing",
    "Explain the Node event loop and test an API",
  ],
  [
    1,
    "Transactions & concurrency",
    "Practice linked lists and tree traversals",
    "Model order, inventory and payment transactions",
    "Reproduce a race condition and test a fix with simultaneous requests",
  ],
  [
    1,
    "Order processing",
    "Practice heaps and graph traversal with BFS and DFS",
    "Prevent duplicate payments with idempotency keys",
    "Test rollbacks, retries and audit logs in the order service",
  ],
  [
    2,
    "Networking in C++",
    "Study TCP, DNS, HTTP and TLS",
    "Build a socket server with request parsing and timeouts",
    "Practice backtracking, greedy algorithms and tries",
  ],
  [
    2,
    "Concurrency & interviews",
    "Build a thread pool, serve files and benchmark concurrent requests",
    "Practice dynamic programming and union-find. Review 150 problems in total",
    "Review job offers against a personal compensation target and mentorship quality",
  ],
  [
    3,
    "Deploy an application",
    "Learn Linux processes, permissions and shell basics",
    "Containerize the order service with Docker and configure Nginx",
    "Deploy with CI tests and a rollback plan. Review AWS fundamentals",
  ],
  [
    3,
    "Queues & observability",
    "Cache product reads with Redis and test expiry",
    "Add a RabbitMQ notification worker with bounded retries",
    "Monitor errors and latency during a load test",
  ],
  [
    4,
    "Build a key-value store",
    "Learn Go routines, channels and cancellation",
    "Implement TCP GET, SET and DELETE in Go or C++",
    "Add key expiration and concurrent client tests",
  ],
  [
    4,
    "Scale the store",
    "Add persistence and test crash recovery",
    "Benchmark LRU eviction under memory pressure",
    "Document replication, partitioning and load balancing trade-offs",
  ],
  [
    5,
    "Interview practice",
    "Run two timed coding interviews and revisit mistakes",
    "Walk through an order system design with a peer",
    "Prepare examples of ownership, debugging and teamwork",
  ],
  [
    5,
    "Year one review",
    "Publish a project write-up with measured results",
    "Review application outcomes and target international openings",
    "Audit skill gaps and update next year’s plan",
  ],
  [
    6,
    "Service ownership",
    "Own a feature from requirements to release",
    "Define failure cases and production checks",
  ],
  [
    6,
    "Production debugging",
    "Reproduce a slow request with tracing",
    "Write an incident report and prevention test",
  ],
  [
    6,
    "Database depth",
    "Practice migrations and restore a backup in staging",
    "Compare isolation levels under load",
  ],
  [
    7,
    "Distributed systems",
    "Study consistency and replication",
    "Test a network failure in a local demo",
  ],
  [
    7,
    "Systems design",
    "Design a notification service with capacity estimates",
    "Review the design with another engineer",
  ],
  [
    7,
    "Choose a focus",
    "Compare backend, infrastructure and C++ work you enjoyed",
    "Pick one specialty and ship a measurable improvement",
  ],
  [
    8,
    "Portfolio evidence",
    "Write a technical case study for your best project",
    "Update résumé and check every demo link",
  ],
  [
    8,
    "Remote search",
    "Shortlist employers that hire in your location",
    "Send tailored applications and track replies",
  ],
  [
    8,
    "Relocation options",
    "Check graduate roles and sponsorship eligibility",
    "Compare funded CS programs and deadlines",
  ],
  [
    9,
    "Interview rounds",
    "Practice coding and system design under time limits",
    "Rehearse a production incident walkthrough",
  ],
  [
    9,
    "Evaluate opportunities",
    "Compare compensation, growth and time zones",
    "Request feedback and negotiate a suitable offer",
  ],
  [
    9,
    "Two-year review",
    "Demonstrate independent design, deployment and operations",
    "Review income growth, career options and set your next goal",
  ],
];
export let advice = [
  [
    "When you feel behind",
    "Start with one small task. Missing a week doesn’t erase what you learned.",
  ],
  [
    "Use AI deliberately",
    "At work, use AI to deliver efficiently and review every change. When learning, try first, ask for hints, then close the chat and rebuild it. Can you explain, modify and debug the result?",
  ],
  [
    "Keep your options open",
    "Keep your job while you interview. Aim for more backend responsibility, code reviews and mentoring. Use big-tech interview standards for practice while applying to local product teams and international employers.",
  ],
  [
    "Where to apply",
    "Look for Associate Software Engineer, Software Engineer I, Node.js, TypeScript and backend roles. Research teams like Motive, Arbisoft, Careem and Educative. Verify remote eligibility, location, sponsorship and current openings. Track applications and follow up.",
  ],
  [
    "Build depth",
    "Keep TypeScript for production and C++ for algorithms. Explore Go after the basics. Hold off on extra frameworks, certificates and Kubernetes until a project calls for them.",
  ],
  [
    "Protect your energy",
    "Plan about 11 hours around your job. Monday to Thursday each get 90 minutes. Friday gets one hour for applications, Saturday three hours for building, Sunday one hour for review. Scale down on busy weeks.",
  ],
  [
    "Show engineering decisions",
    "Lead your résumé with things you owned. Replace “many data-entry forms” with the specific ordering workflows you built. Show a dashboard first, verify portfolio documentation, and publish only permitted work with defensible metrics.",
  ],
  [
    "Think beyond one employer",
    "Compare remote work, relocation and funded master’s programs in computer science, software, data or distributed systems. Weigh actual costs, learning and take-home income. An expensive degree is no cure for uncertainty.",
  ],
  [
    "When you lose interest",
    "Try a C++ server or a database experiment. Notice whether debugging, algorithms or performance work keeps you curious. Choose the next experiment based on that evidence.",
  ],
];
export let links = [
  ["NeetCode 150", "neetcode.io/practice"],
  ["LeetCode", "leetcode.com"],
  [
    "MIT Algorithms",
    "ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
  ],
  ["VisuAlgo", "visualgo.net/en"],
  ["Backend roadmap", "roadmap.sh/backend"],
  ["Hussein Nasser", "www.youtube.com/@hnasr"],
  ["PostgreSQL", "www.postgresql.org/docs/"],
  ["Node.js", "nodejs.org/en/learn"],
  ["Operating Systems", "pages.cs.wisc.edu/~remzi/OSTEP/"],
  ["CMU Databases", "15445.courses.cs.cmu.edu/"],
  ["Beej’s Networking Guide", "beej.us/guide/bgnet/"],
  ["Nand2Tetris", "www.nand2tetris.org"],
  ["MIT Distributed Systems", "pdos.csail.mit.edu/6.824/"],
  ["Teach Yourself CS", "teachyourselfcs.com"],
  ["CodeCrafters", "codecrafters.io"],
  ["Build Your Own X", "github.com/codecrafters-io/build-your-own-x"],
  ["Coding Challenges", "codingchallenges.fyi"],
];
links.push(
  ["Docker workshop", "docs.docker.com/get-started/workshop/"],
  ["GitHub Actions", "docs.github.com/en/actions"],
  ["Redis docs", "redis.io/docs/latest/"],
  ["RabbitMQ tutorials", "www.rabbitmq.com/tutorials"],
  ["Go tour", "go.dev/tour/"],
  ["AWS training", "aws.amazon.com/training/"],
  ["NGINX beginner guide", "nginx.org/en/docs/beginners_guide.html"],
);
export let phaseLinks = [
  [0, 2, 3, 6, 7],
  [6, 9, 5],
  [10, 8, 11, 16],
  [17, 18, 19, 20, 22, 23],
  [21, 14, 12],
  [0, 1, 4],
  [6, 7, 18],
  [12, 9, 13],
  [1, 15, 16],
  [0, 4, 13],
];
export let prompts = [
  "Start with arrays and hashing",
  "Solve a timed problem and explain complexity",
  "Study a lecture on sorting and search",
  "Trace a graph traversal visually",
  "Audit your backend knowledge",
  "Explore API design and database internals",
  "Practice joins, indexes and transaction isolation",
  "Trace the event loop",
  "Read about threads and concurrency",
  "Study query execution and locking",
  "Open a TCP connection in C++",
  "Connect machine instructions to hardware",
  "Study replication and fault tolerance",
  "Choose one CS fundamentals gap",
  "Implement a key-value command",
  "Choose a systems project and define its scope",
  "Build an HTTP parser",
  "Containerize an API",
  "Run tests on every push",
  "Experiment with expiring keys",
  "Build a message producer and consumer",
  "Practice channels and goroutines",
  "Study cloud compute and storage basics",
  "Configure a reverse proxy",
];

export let projectMonths = [
  [2, 3, 6, 7],
  [4, 5],
  [8, 9],
];

// A profile is configured once, before mounting the router. Legacy demo remains unchanged.
export let activeProfile = null;
export let customPlan = null;
export let startMonth = "2027-01";
export let endDate = "2028-12-31";
export const resourceHref = (url) =>
  /^https?:\/\//i.test(url) ? url : "https://" + url;
const legacy = {
  months,
  phases,
  links,
  prompts,
  phaseLinks,
  projectMonths,
  advice,
};
export function configurePlan(profile) {
  ({ months, phases, links, prompts, phaseLinks, projectMonths, advice } =
    legacy);
  customPlan = null;
  startMonth = "2027-01";
  endDate = "2028-12-31";
  activeProfile = profile;
  if (!profile?.roadmap) return;
  customPlan = profile.roadmap;
  startMonth = profile.start;
  const [y, m] = startMonth.split("-").map(Number);
  const end = new Date(y, m - 1 + customPlan.months.length, 0);
  endDate = [
    end.getFullYear(),
    String(end.getMonth() + 1).padStart(2, "0"),
    String(end.getDate()).padStart(2, "0"),
  ].join("-");
  phases = [...new Set(customPlan.months.map((m) => m.phase))];
  months = customPlan.months.map((m) => [
    phases.indexOf(m.phase),
    m.title,
    ...m.milestones,
  ]);
  links = [];
  prompts = [];
  phaseLinks = phases.map(() => []);
  customPlan.months.forEach((m) =>
    m.resources.forEach((r) => {
      const j = links.length;
      links.push([r.title, r.url]);
      prompts.push(r.prompt);
      phaseLinks[phases.indexOf(m.phase)].push(j);
    }),
  );
  projectMonths = customPlan.projects.map((p) => p.months);
  advice = customPlan.advice.map((a) => [a.title, a.body]);
}

// Project links follow their original stable IDs, not their editable list position.
export function projectStages(project) {
  const index = customPlan
    ? /^p\d+$/.test(project.id)
      ? Number(project.id.slice(1))
      : -1
    : ["orders", "server", "kv"].indexOf(project.id);
  return projectMonths[index] || [];
}
