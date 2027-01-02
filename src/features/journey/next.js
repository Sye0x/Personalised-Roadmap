import { monday, shift, week } from "../../lib/state.js";
import { weekday, overdue } from "../planner/daily.js";
import { startMonth, endDate } from "../../data/plan.js";
import { inProgress } from "../focus/focus.js";
import { short, minutes } from "../../lib/format.js";

// Look ahead without saving unvisited weeks or creating a backlog.
export function nextStep(data, today, pinned = []) {
  const limit = data.flow?.deadline ?? endDate;
  const start = startMonth + "-01";
  const now = monday(today),
    list =
      data.weeks[now] ??
      (today < start || today > limit ? [] : week(now, data.flow));
  const timer = data.timer;
  const task =
    timer &&
    (data.weeks[timer.week] ?? week(timer.week, data.flow)).find(
      (t) => t.id === timer.id,
    );
  if (timer && inProgress(timer))
    return {
      title: timer.title,
      hint: timer.until ? "Focus session running" : "Focus session paused",
      action: "focus",
      label: "Return to timer",
    };
  if (timer?.finished && task && !task.done)
    return {
      title: task.title,
      hint: "Session saved. Check off the task if you finished it.",
      action: "finish",
      label: "Mark task done",
      task,
      when: timer.week,
    };
  if (data.rest?.includes(today))
    return {
      title: "Recovery day",
      hint: "Your streak is protected. Resume whenever you’re ready.",
      action: "pace",
      label: "Recovery options",
    };
  // The sample includes full boundary weeks. Keep custom tasks available outside the calendar.
  const inRange = (date, t, w) =>
    (date >= start && date <= limit) || t.id !== w + "-" + t.day;
  const due = [
    ...list.filter((t) => t.day === weekday(today) && inRange(today, t, now)),
    ...pinned,
  ].filter((t) => !t.done);
  const pending = due.find((t) => t.id === timer?.id) || due[0];
  if (pending)
    return {
      title: pending.title,
      hint: minutes(pending.time) + " · " + due.length + " left today",
      label: "Open focus timer",
      action: "pick",
      task: pending,
      when: pending.sourceWeek || now,
    };
  const missed = overdue(data, today).filter(({ due, task, week }) =>
    inRange(due, task, week),
  );
  if (missed.length)
    return {
      title: missed[0].task.title,
      hint:
        "Missed on " +
        short(missed[0].due) +
        ". Move it to today or adjust your plan.",
      action: "missed",
      label: "Review missed tasks",
    };
  const core = list.filter((t) => !t.bonus);
  if (
    today > limit ||
    (data.goals.flat().length > 0 && data.goals.flat().every((g) => g.done))
  )
    return {
      title: data.goals.flat().some((g) => !g.done)
        ? "Review your remaining milestones"
        : "Review your results",
      hint:
        today > limit ? "Your timeline has ended." : "Your goals are complete.",
      action: "review",
      label: "Review progress",
    };
  if (today >= start && core.length && core.every((t) => t.done))
    return {
      title: "Weekly tasks complete",
      hint: "Check your mastery, try a challenge or take a break.",
      action: "pace",
      label: "Choose what’s next",
    };
  for (
    let w = monday(today < start ? start : today);
    w <= limit;
    w = shift(w, 7)
  ) {
    const next = (data.weeks[w] ?? week(w, data.flow))
      .filter(
        (t) =>
          !t.done &&
          shift(w, t.day) >= start &&
          shift(w, t.day) > today &&
          shift(w, t.day) <= limit,
      )
      .sort((a, b) => a.day - b.day)[0];
    if (next) {
      const day = shift(w, next.day);
      return {
        title: next.title,
        hint:
          (today < start ? "First task" : "Next scheduled task") +
          " · " +
          short(day) +
          " · " +
          minutes(next.time),
        action: "preview",
        day,
        label: "View day",
      };
    }
  }
  return {
    title: "No more tasks scheduled",
    hint: "Review your milestones or add a practice session.",
    action: "month",
    label: "Review milestones",
  };
}
