// Persist absolute deadlines. The interval only repaints the display.
export const prepare = (task, week, minutes = task.time) => ({
  id: task.id,
  title: task.title,
  week,
  duration: minutes * 60000,
  left: minutes * 60000,
  until: 0,
  finished: false,
});
export function left(t, now) {
  return t.until ? Math.max(0, Math.min(t.left, t.until - now)) : t.left;
}
export function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .slice(s >= 3600 ? 0 : 1)
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
export function spent(ms) {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return seconds + "s";
  return [
    seconds >= 3600 ? Math.floor(seconds / 3600) + "h" : "",
    (Math.floor(seconds / 60) % 60) + "m",
    seconds < 3600 && seconds % 60 ? (seconds % 60) + "s" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
export const inProgress = (t) =>
  !!t && !t.finished && (!!t.until || t.left < t.duration);
export function saveSession(d, now) {
  const t = d.timer;
  if (!inProgress(t)) return d;
  const remaining = left(t, now),
    ms = t.duration - remaining;
  const end = t.until ? Math.min(t.until, now) : now;
  const entry = { id: t.id, title: t.title, ms, end, full: remaining === 0 };
  return {
    ...d,
    timer: { ...t, until: 0, left: remaining, finished: true },
    sessions: ms > 0 ? [entry, ...(d.sessions || [])] : d.sessions || [],
  };
}
export function control(d, action, now) {
  const t = d.timer;
  if (!t) return d;
  if (action === "save" || (t.until && left(t, now) === 0))
    return saveSession(d, now);
  if (action === "pause" && t.until)
    return { ...d, timer: { ...t, until: 0, left: left(t, now) } };
  if (action === "start" && !t.until && !t.finished)
    return { ...d, timer: { ...t, until: now + t.left } };
  if (action === "reset")
    return {
      ...d,
      timer: { ...t, until: 0, left: t.duration, finished: false },
    };
  return d;
}
export function validFocus(data) {
  const t = data.timer,
    positive = (n) => Number.isSafeInteger(n) && n > 0 && n <= 86400000;
  const fields = (v) =>
    v && typeof v.id === "string" && typeof v.title === "string";
  return (
    (t == null ||
      (fields(t) &&
        typeof t.week === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(t.week) &&
        positive(t.duration) &&
        Number.isInteger(t.left) &&
        t.left >= 0 &&
        t.left <= t.duration &&
        Number.isSafeInteger(t.until) &&
        t.until >= 0 &&
        t.until < 8640000000000000 &&
        typeof t.finished === "boolean" &&
        (!t.finished || !t.until))) &&
    (data.sessions === undefined ||
      (Array.isArray(data.sessions) &&
        data.sessions.every(
          (s) =>
            fields(s) &&
            positive(s.ms) &&
            Number.isSafeInteger(s.end) &&
            s.end > 0 &&
            s.end < 8640000000000000 &&
            typeof s.full === "boolean",
        )))
  );
}
