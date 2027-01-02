import { date, monday, shift, week, initial } from "../../lib/state.js";
export const weekday = (day) => (date(day).getDay() + 6) % 7;
export function tasksOn(data, day) {
  const w = monday(day);
  const list = data.weeks[w] ?? week(w, data.flow);
  return list.filter((t) => t.day === weekday(day));
}
// Never invent a backlog for a week the user didn't plan or visit.
export function overdue(data, today) {
  return Object.entries(data.weeks)
    .filter(([w]) => w < today)
    .flatMap(([w, list]) =>
      list
        .filter((t) => !t.done)
        .map((task) => ({ task, week: w, due: shift(w, task.day) })),
    )
    .filter((entry) => entry.due < today)
    .sort((a, b) => b.due.localeCompare(a.due));
}
export function startPlan(today) {
  const w = monday(today);
  const d = initial(w);
  d.weeks[w] = d.weeks[w].filter((t) => t.day >= weekday(today));
  return d;
}
export function ensureWeek(data, today) {
  const w = monday(today);
  if (data.weeks[w]) return data;
  return { ...data, weeks: { ...data.weeks, [w]: week(w, data.flow) } };
}
export function moveToday(data, from, id, today) {
  const dest = monday(today);
  const list = data.weeks[from] || [];
  const t = list.find((x) => x.id === id);
  if (!t || t.done || shift(from, t.day) >= today) return data;
  const weeks = { ...data.weeks, [from]: list.filter((x) => x.id !== id) };
  const moved = {
    ...t,
    day: weekday(today),
    carriedFrom: t.carriedFrom || shift(from, t.day),
  };
  weeks[dest] = [...(weeks[dest] ?? week(dest, data.flow)), moved];
  const result = { ...data, weeks };
  if (data.timer?.id === id) result.timer = { ...data.timer, week: dest };
  return result;
}
