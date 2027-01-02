// Optional for existing v1 progress and backups.
export function validJourney(f, size, dateOK) {
  if (f === undefined) return true;
  const stage = (i) => Number.isInteger(i) && i >= 0 && i < size;
  const map = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const entry = (r) =>
    map(r) &&
    dateOK(r.date) &&
    Number.isInteger(r.rating) &&
    r.rating >= 1 &&
    r.rating <= 5 &&
    typeof r.note === "string";
  return (
    map(f) &&
    f.version === 1 &&
    stage(f.active) &&
    dateOK(f.started) &&
    dateOK(f.deadline) &&
    ["active", "paused", "completed", "archived"].includes(f.status) &&
    (f.completed === undefined
      ? f.status !== "completed"
      : dateOK(f.completed)) &&
    (f.reflection === undefined || typeof f.reflection === "string") &&
    Number.isInteger(f.hours) &&
    f.hours >= 1 &&
    f.hours <= 80 &&
    Array.isArray(f.seen) &&
    f.seen.every(stage) &&
    Array.isArray(f.tips) &&
    f.tips.every((x) => typeof x === "string") &&
    map(f.reviews) &&
    Object.entries(f.reviews).every(
      ([k, r]) => dateOK(k) && entry(r) && typeof r.load === "string",
    ) &&
    map(f.assessments) &&
    Object.entries(f.assessments).every(
      ([k, r]) =>
        stage(+k) &&
        entry(r) &&
        typeof r.evidence === "string" &&
        typeof r.outcome === "string",
    )
  );
}
