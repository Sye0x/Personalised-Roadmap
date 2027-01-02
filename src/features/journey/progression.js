import { months, endDate, activeProfile } from "../../data/plan.js";
import { shift, monday, index, week, count } from "../../lib/state.js";
import { nextStep } from "./next.js";
import { weekday } from "../planner/daily.js";
import { inProgress } from "../focus/focus.js";
import { buildTree } from "../skills/tree.js";

export function migrate(d, today, existing = false) {
  if (d.flow) return d;
  const dates = [
    today,
    ...Object.values(d.weeks)
      .flat()
      .map((t) => t.done)
      .filter(Boolean),
    ...d.goals
      .flat()
      .map((g) => g.done)
      .filter(Boolean),
  ].sort();
  const flow = {
    version: 1,
    started: dates[0],
    active: existing ? index(today) : 0,
    seen: existing ? [index(today)] : [],
    status: "active",
    deadline: endDate,
    assessments: {},
    reviews: {},
    tips: [],
    hours: activeProfile?.hours || 8,
  };
  return { ...d, flow };
}
export const achieved = (d, i) =>
  !!d.flow.assessments[i] && d.goals[i].every((g) => g.done);
export const remaining = (d) =>
  months.map((_, i) => i).filter((i) => !achieved(d, i));
export const closed = (d) => ["archived", "completed"].includes(d.flow.status);
export function nextAction(d, today, pinned = []) {
  const f = d.flow,
    i = f.active,
    w = monday(today),
    core = (d.weeks[w] || []).filter((t) => !t.bonus);
  const action = (action, title, label, hint) => ({
    action,
    title,
    label,
    hint,
  });
  if (closed(d))
    return action(
      "summary",
      f.completed ? "You reached the summit" : "Journey archived",
      "View summary",
      "Your records are saved.",
    );
  if (inProgress(d.timer) || d.timer?.finished) {
    const n = nextStep(d, today, pinned);
    if (["focus", "finish"].includes(n.action)) return n;
  }
  if (f.status === "paused")
    return action(
      "resume",
      "Journey paused",
      "Resume journey",
      "Pick up where you left off.",
    );
  if (!remaining(d).length)
    return action(
      "final",
      "Review your destination",
      "Final review",
      "All stages reviewed. Check your original goals before finishing.",
    );
  if (today > f.deadline)
    return action(
      "schedule",
      "Your target date has passed",
      "Adjust timeline",
      "Extend your plan or archive your work so far.",
    );
  if (!f.seen.includes(i))
    return action(
      "intro",
      months[i][1],
      "Explore stage",
      "See what you’ll learn and how to finish this stage.",
    );
  if (d.rest?.includes(today)) return nextStep(d, today, pinned);
  const ready = core.length > 0 && count(core) === core.length;
  if (
    !f.reviews[w] &&
    core.length &&
    (ready ||
      (weekday(today) === 6 &&
        core.filter((t) => t.day === 6).every((t) => t.done)))
  )
    return action(
      "weekly",
      ready ? "Weekly tasks complete" : "Wrap up your week",
      "Review week",
      "Reflect on the workload and decide what to do next.",
    );
  if (
    d.goals[i].every((g) => g.done) &&
    !achieved(d, i) &&
    !core.some((t) => t.practice === i && !t.done)
  )
    return action(
      "assess",
      "Check your understanding",
      "Review stage",
      "Your milestones are complete. Record what you can do independently.",
    );
  const pending = Object.entries(d.weeks)
    .flatMap(([when, list]) =>
      list.filter((t) => !t.done && t.working).map((task) => ({ task, when })),
    )
    .at(-1);
  if (pending)
    return {
      ...action(
        "pick",
        pending.task.title,
        "Resume task",
        pending.task.blocked
          ? "Revisit your blocker"
          : "Continue where you left off",
      ),
      ...pending,
    };
  const next = nextStep(d, today, pinned);
  if (next.action === "pick") return { ...next, label: "Open task" };
  if (
    next.action === "review" ||
    next.action === "month" ||
    (next.action === "pace" && ready)
  )
    return action(
      "stage",
      months[i][1],
      "Check milestones",
      "Review what you can demonstrate or choose more practice.",
    );
  return next;
}
export function assess(d, i, today, entry) {
  const assessments = { ...d.flow.assessments, [i]: { ...entry, date: today } };
  const active = months.findIndex(
    (_, j) => !assessments[j] || d.goals[j].some((g) => !g.done),
  );
  return {
    ...d,
    flow: { ...d.flow, assessments, active: active < 0 ? i : active },
  };
}
export function finish(d, today, reflection) {
  if (
    remaining(d).length ||
    d.goals.flat().some((g) => !g.done) ||
    inProgress(d.timer)
  )
    return d;
  return {
    ...d,
    flow: { ...d.flow, completed: today, status: "completed", reflection },
  };
}
export function practice(d, today, i, title) {
  const w = monday(today),
    t = {
      id: crypto.randomUUID(),
      title,
      day: weekday(today),
      time: 25,
      cat: "Review",
      stage: i,
      practice: i,
      done: "",
    };
  return { ...d, weeks: { ...d.weeks, [w]: [...(d.weeks[w] || []), t] } };
}
export function reschedule(d, today, hours, deadline) {
  // Preserve original IDs and completed work. Move only open work from visited weeks.
  const w = monday(today),
    weeks = { ...d.weeks },
    queue = [];
  for (const [k, list] of Object.entries(weeks).sort()) {
    weeks[k] = list.filter((t) => {
      if (t.done || t.id === d.timer?.id || t.earlyOn || t.bonus || k > w)
        return true;
      queue.push({
        ...t,
        stage: t.stage ?? index(shift(k, t.day)),
        carriedFrom: t.carriedFrom || shift(k, t.day),
      });
      return false;
    });
  }
  let cursor = w;
  const days = activeProfile?.days?.length
    ? activeProfile.days.map(Number).sort()
    : [0, 1, 2, 3, 4, 5, 6];
  for (const t of queue) {
    while (true) {
      const slots = days.filter((n) => shift(cursor, n) >= today);
      const list =
        weeks[cursor] ?? week(cursor, { ...d.flow, hours, deadline });
      if (
        slots.length &&
        (!list.length ||
          list.reduce((s, x) => s + x.time, 0) + t.time <= hours * 60 ||
          cursor > deadline)
      ) {
        const day = slots.reduce((a, b) =>
          list.filter((x) => x.day === a).length <=
          list.filter((x) => x.day === b).length
            ? a
            : b,
        );
        weeks[cursor] = [...list, { ...t, day }];
        break;
      }
      // Reserve space for carried work before generating new practice.
      cursor = shift(cursor, 7);
      weeks[cursor] ??= [];
    }
  }
  return {
    ...d,
    weeks,
    flow: {
      ...d.flow,
      hours,
      deadline: cursor > deadline ? shift(cursor, 6) : deadline,
    },
  };
}
export function metrics(d, activity) {
  const tasks = Object.values(d.weeks).flat(),
    tree = [...buildTree(d).values()];
  let longest = 0,
    run = 0,
    prev;
  for (const date of Object.keys(activity).sort()) {
    run = prev && shift(prev, 1) === date ? run + 1 : 1;
    prev = date;
    longest = Math.max(longest, run);
  }
  return {
    "Tasks finished": count(tasks),
    "Focus minutes": Math.round(
      (d.sessions || []).reduce((s, x) => s + x.ms, 0) / 60000,
    ),
    "Active days": Object.keys(activity).length,
    "Longest run": longest,
    "Skills mastered": tree.filter((n) => n.mastered).length,
    "Stages reviewed": months.length - remaining(d).length,
    Milestones: count(d.goals.slice(0, -1).flat()),
    "Goals reached": count(d.goals.at(-1)),
  };
}
