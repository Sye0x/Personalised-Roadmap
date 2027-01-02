import { monday, week, shift, index, count } from "../../lib/state.js";
import { weekday } from "../planner/daily.js";
import { months, phaseLinks, endDate } from "../../data/plan.js";
import { checks, topicChallenges, challenge, feelings } from "./challenges.js";

export const score = (mask) => checks.filter((_, n) => mask & (1 << n)).length;
export function skill(d, id) {
  return (
    d.skills?.[id] || {
      name: months[Number(id.slice(1))]?.[1] || "",
      mask: 0,
      rating: 0,
      draft: "",
      history: [],
    }
  );
}
export function patchSkill(d, id, changes) {
  return {
    ...d,
    skills: { ...d.skills, [id]: { ...skill(d, id), ...changes } },
  };
}
export function saveEntry(d, id, today) {
  const s = skill(d, id);
  if (!s.draft.trim() && !s.rating && !s.mask) return d;
  const entry = {
    date: today,
    mask: s.mask,
    rating: s.rating,
    text: s.draft.trim(),
  };
  return patchSkill(d, id, { draft: "", history: [entry, ...s.history] });
}
export function getPace(d, today) {
  const w = monday(today),
    core = (d.weeks[w] || week(w, d.flow)).filter((t) => !t.bonus);
  const ready = core.length > 0 && count(core) === core.length;
  let cursor = w,
    target = shift(w, 7);
  // Preserve the calendar and skip weeks already finished in advance.
  while (
    target <= (d.flow?.deadline ?? endDate) &&
    d.weeks[target]?.every((t) => t.done || t.bonus)
  ) {
    cursor = target;
    target = shift(cursor, 7);
  }
  const topic = d.flow?.active ?? index(shift(cursor, 3)),
    next = d.flow ? topic : index(shift(target, 3));
  const id = "m" + topic,
    s = skill(d, id);
  const available =
    target > (d.flow?.deadline ?? endDate)
      ? []
      : (d.weeks[target] || week(target, d.flow)).filter(
          (t) => !t.done && !t.bonus,
        );
  const used = new Set(
    Object.values(d.weeks)
      .flat()
      .map((t) => t.bonus),
  );
  const choices = topicChallenges(topic)
    .map((_, j) => topic + "-" + j)
    .filter((k) => !used.has(k));
  // Low confidence favors shorter practice. A missing independent solution favors implementation.
  if ((s.rating && s.rating <= 2) || (!(s.mask & 1) && s.mask))
    choices.sort((a, b) => challenge(a)[1] - challenge(b)[1]);
  else if (s.mask & 1 && !(s.mask & 2))
    choices.sort((a, b) => challenge(b)[1] - challenge(a)[1]);
  const left = core.length - count(core);
  return {
    w,
    topic,
    id,
    s,
    ready,
    left,
    choices,
    target,
    next,
    available,
    resting: d.rest?.includes(today) || false,
    resources: phaseLinks[months[next][0]],
    complete: ready && s.mask === 31,
  };
}
export function addBonus(d, today, code) {
  const p = getPace(d, today);
  if (!p.ready || p.resting || !p.choices.includes(code)) return d;
  const [title, time, , , , , cat] = challenge(code);
  const task = {
    title,
    time,
    cat,
    bonus: code,
    id: "challenge-" + code,
    day: weekday(today),
    done: "",
  };
  return { ...d, weeks: { ...d.weeks, [p.w]: [...d.weeks[p.w], task] } };
}
export function pinEarly(d, today, id, remove = false) {
  const p = getPace(d, today);
  if (!p.complete || p.resting || !p.available.some((t) => t.id === id))
    return d;
  const list = d.weeks[p.target] || week(p.target, d.flow);
  return {
    ...d,
    weeks: {
      ...d.weeks,
      [p.target]: list.map((t) =>
        t.id === id ? { ...t, earlyOn: remove ? undefined : today } : t,
      ),
    },
  };
}
export function setRecovery(d, today, on) {
  const p = getPace(d, today);
  if (on && !p.ready) return d;
  let days = new Set(d.rest || []);
  for (let x = today; x < shift(p.w, 7); x = shift(x, 1))
    on ? days.add(x) : days.delete(x);
  return { ...d, rest: [...days].sort() };
}
export function streakDays(activity, today, rest = []) {
  let n = 0;
  const skip = new Set(rest);
  for (
    let d = activity[today] ? today : shift(today, -1);
    activity[d] || skip.has(d);
    d = shift(d, -1)
  ) {
    if (activity[d]) n++;
  }
  return n;
}
export function paceSummary(data, today, comments) {
  const p = getPace(data, today);
  const entries = Object.values(data.skills || {}).filter(
    (s) => s.mask || s.rating || s.history.length,
  );
  const tasks = Object.entries(data.weeks).flatMap(([w, list]) =>
    list.map((t) => ({ ...t, due: shift(w, t.day) })),
  );
  const early = tasks.filter((t) => !t.bonus && t.done && t.done < t.due);
  const extra = tasks.filter((t) => t.bonus);
  const pins = tasks.filter((t) => t.earlyOn && !t.done && t.due > today);
  const lines = [
    "## Adaptive learning and self-assessment",
    "Core week " +
      (p.ready ? "complete" : p.left + " tasks open") +
      ". " +
      early.length +
      " tasks finished ahead of their due date. " +
      count(extra) +
      " of " +
      extra.length +
      " optional challenges finished.",
    "Current practice: " +
      months[p.topic][1] +
      ". " +
      (p.resting
        ? "Recovery selected until next Monday. Respect this break."
        : p.complete
          ? "Mastery self-check complete. Consider advancing."
          : "Recommend practice for any unconfirmed skills."),
    ...pins.map(
      (t) =>
        "Working ahead on " + JSON.stringify(t.title) + " scheduled " + t.due,
    ),
    ...extra
      .slice(-6)
      .map(
        (t) =>
          (t.done ? "Completed" : "Open") +
          " bonus: " +
          JSON.stringify(t.title),
      ),
    "These are self-ratings. Compare confidence with concrete work, and suggest a small test for any gap. Unchecked means unconfirmed.",
  ];
  if (!entries.length) lines.push("No skill ratings recorded yet.");
  for (const s of entries) {
    lines.push(
      "- " +
        JSON.stringify(s.name) +
        " · " +
        score(s.mask) +
        "/5 checks · " +
        (s.rating
          ? feelings[s.rating - 1] + " (" + s.rating + "/5)"
          : "confidence unrated") +
        " · Unconfirmed: " +
        (checks.filter((_, i) => !(s.mask & (1 << i))).join(" ") || "none"),
    );
    if (comments)
      for (const h of s.history)
        lines.push(
          "  " +
            h.date +
            " · " +
            score(h.mask) +
            "/5 checks · confidence " +
            (h.rating ? h.rating + "/5" : "unrated") +
            " · " +
            JSON.stringify(h.text) +
            " · Unconfirmed at the time: " +
            (checks.filter((_, i) => !(h.mask & (1 << i))).join(" ") || "none"),
        );
  }
  return lines.join("\n");
}
