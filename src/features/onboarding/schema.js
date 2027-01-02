import { z } from "zod";
const title = z.string().trim().min(1).max(220);
const body = z.string().trim().min(1).max(4000);
export const categories = [
  "DSA",
  "Backend",
  "Project",
  "Career",
  "Review",
  "Systems",
  "Personal",
];
const url = z
  .string()
  .trim()
  .url()
  .max(1000)
  .refine((v) => /^https?:\/\//i.test(v), "Use an HTTP or HTTPS URL.");
const task = z
  .object({
    title,
    day: z.number().int().min(0).max(6),
    minutes: z.number().int().min(1).max(480),
    category: z.enum(categories),
    objective: body.optional(),
    criteria: body.optional(),
    milestone: z.number().int().min(0).max(11).optional(),
  })
  .strict();
export const roadmapSchema = z
  .object({
    version: z.literal(1),
    title,
    months: z
      .array(
        z
          .object({
            title,
            phase: title,
            milestones: z.array(title).min(1).max(12),
            weeklyTasks: z.array(task).min(1).max(21),
            requires: z.array(z.number().int().nonnegative()).max(24),
            resources: z
              .array(z.object({ title, url, prompt: title }).strict())
              .max(10),
          })
          .strict(),
      )
      .min(1)
      .max(24),
    goals: z.array(title).min(1).max(20),
    projects: z
      .array(
        z
          .object({
            title,
            body,
            months: z.array(z.number().int().nonnegative()).min(1).max(24),
          })
          .strict(),
      )
      .max(20),
    advice: z.array(z.object({ title, body }).strict()).max(30),
  })
  .strict()
  .superRefine((plan, ctx) => {
    const issue = (path, message) =>
      ctx.addIssue({ code: "custom", path, message });
    const unique = (values) => new Set(values).size === values.length;
    if (!unique(plan.months.map((m) => m.title.toLowerCase())))
      issue(["months"], "Month skill titles must be unique.");
    plan.months.forEach((m, i) => {
      m.weeklyTasks.forEach((t, j) => {
        if (t.milestone !== undefined && t.milestone >= m.milestones.length)
          issue(
            ["months", i, "weeklyTasks", j, "milestone"],
            "Choose an existing milestone.",
          );
      });
      if (!unique(m.requires) || m.requires.some((n) => n >= i))
        issue(
          ["months", i, "requires"],
          "Use unique zero-based indexes of earlier months only.",
        );
      for (let day = 0; day < 7; day++)
        if (
          m.weeklyTasks
            .filter((t) => t.day === day)
            .reduce((n, t) => n + t.minutes, 0) > 1440
        )
          issue(
            ["months", i, "weeklyTasks"],
            "A day's tasks cannot exceed 24 hours.",
          );
    });
    plan.projects.forEach((p, i) => {
      if (!unique(p.months) || p.months.some((n) => n >= plan.months.length))
        issue(
          ["projects", i, "months"],
          "Use unique valid zero-based month indexes.",
        );
    });
  });
const durationSchema = z.coerce
  .number()
  .int("Enter a whole number of months.")
  .min(1, "Choose at least 1 month.")
  .max(24, "Choose no more than 24 months.");
export const profileSchema = z.object({
  experience: title.optional(),
  days: z.array(z.enum(["0", "1", "2", "3", "4", "5", "6"])).optional(),
  name: z.string().trim().min(2, "Enter at least two characters.").max(60),
  goal: z.string().trim().min(5, "Describe what you want to achieve.").max(300),
  hours: z.coerce.number().int().min(1).max(80),
  // Optional for profiles and backups created before timeline selection was added.
  duration: durationSchema.optional(),
  start: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .refine(
      (v) => Number(v.slice(0, 4)) >= 2000 && Number(v.slice(0, 4)) <= 2099,
      "Choose a valid start month.",
    ),
});
export const onboardingProfileSchema = profileSchema.extend({
  duration: durationSchema,
});

// The start month counts as the first month of the roadmap.
export function timelineEndMonth(start, duration) {
  if (
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(start || "") ||
    !durationSchema.safeParse(duration).success
  )
    return null;
  const [year, month] = start.split("-").map(Number);
  const offset = month - 1 + Number(duration) - 1;
  return (
    String(year + Math.floor(offset / 12)).padStart(4, "0") +
    "-" +
    String((offset % 12) + 1).padStart(2, "0")
  );
}
export const example = {
  version: 1,
  title: "Digital illustration",
  months: [
    {
      title: "Drawing fundamentals",
      phase: "Foundations",
      milestones: ["Draw a still life from observation"],
      weeklyTasks: [
        {
          title: "Practice gesture drawing",
          objective: "Draw five poses with clear lines of action.",
          criteria: "Compare the five poses and identify a correction.",
          milestone: 0,
          day: 0,
          minutes: 45,
          category: "Personal",
        },
        {
          title: "Review sketches and write reflections",
          day: 5,
          minutes: 30,
          category: "Review",
        },
      ],
      requires: [],
      resources: [
        {
          title: "Drawabox",
          url: "https://drawabox.com/",
          prompt: "Practice line confidence",
        },
      ],
    },
    {
      title: "Light and composition",
      phase: "Create",
      milestones: ["Finish an original study using three values"],
      weeklyTasks: [
        {
          title: "Make a value study",
          day: 2,
          minutes: 60,
          category: "Project",
        },
      ],
      requires: [0],
      resources: [],
    },
  ],
  goals: ["Publish three finished original illustrations"],
  projects: [
    {
      title: "Illustration portfolio",
      body: "Produce and critique a small original portfolio.",
      months: [0, 1],
    },
  ],
  advice: [
    {
      title: "Build consistency",
      body: "Practice a manageable amount and keep examples of your work.",
    },
  ],
};
export function parseRoadmap(raw, expectedMonths) {
  if (typeof raw !== "string" || raw.length > 500000)
    throw Error("Roadmap must be JSON text under 500 KB.");
  const clean = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  let value;
  try {
    value = JSON.parse(clean);
  } catch {
    throw Error(
      "Invalid JSON. Paste the complete JSON object, without extra explanation.",
    );
  }
  const result = roadmapSchema.safeParse(value);
  if (!result.success)
    throw Error(
      result.error.issues
        .slice(0, 8)
        .map((e) => (e.path.join(".") || "Roadmap") + ": " + e.message)
        .join("\n"),
    );
  if (expectedMonths !== undefined) {
    const expected = durationSchema.parse(expectedMonths);
    if (result.data.months.length !== expected) {
      throw Error(
        "Timeline mismatch: your chosen duration is " +
          expected +
          " month(s), but this roadmap contains " +
          result.data.months.length +
          " monthly stages. Ask your AI to generate exactly " +
          expected +
          " stages, or go back and change your duration.",
      );
    }
  }
  return result.data;
}
export function aiPrompt(profile) {
  const timeline =
    profile.duration === undefined
      ? "Use 1–24 monthly stages"
      : "Use EXACTLY " +
        profile.duration +
        " monthly stages, one per calendar month, ending in " +
        timelineEndMonth(profile.start, profile.duration) +
        ". Do not shorten or extend the requested timeline. Use " +
        profile.duration +
        " monthly stages";
  return `Create a personalized learning roadmap for Ascent, a personal progress tracker. My goal: ${JSON.stringify(profile.goal)}. Available hours per week: ${profile.hours}. Starting month: ${profile.start}.${profile.duration === undefined ? "" : " Desired duration: " + profile.duration + " month(s). Target completion month: " + timelineEndMonth(profile.start, profile.duration) + "."}
Experience: ${profile.experience || "unspecified"}. Preferred days (Monday=0): ${profile.days?.join(", ") || "any"}. Use these days for tasks.
Return ONLY a valid JSON object using the exact field names and structure in this example. Do not include comments or extra keys.
${timeline}, each with unique skill title, a phase label (reuse for related months), realistic milestones, and recurring weekly tasks. Day is 0=Monday to 6=Sunday. Minutes are integers 1–480 per task. Keep total weekly task time within my budget. Category must be one of ${categories.join(", ")} (Personal is fine for other fields).
Include objective, criteria (observable definition of done), and milestone (zero-based index in this month) for each task. Requires is an array of unique ZERO-BASED indexes of earlier monthly skills (never the same or later month). Project months are zero-based indexes of existing months. Resource URLs must be valid HTTP(S), only include resources you know; empty resources, projects or advice arrays are allowed. Include at least one long-term goal. Include no more than 12 milestones, 21 weekly tasks and 10 resources per month. Use meaningful concise titles, measurable outcomes and manageable plans.
Example shape (illustrative only; replace the example content and use the requested number of months):
${JSON.stringify(example, null, 2)}`;
}
