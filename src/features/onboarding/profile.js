import { profileSchema, roadmapSchema } from "./schema.js";
export const PROFILE_KEY = "ascent-profile-v2";
export const LEGACY_KEY = "ascent-mr-v1";
export function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY));
    if (!p || typeof p.id !== "string" || !/^[a-z0-9-]{1,80}$/.test(p.id))
      return null;
    const info = profileSchema.parse(p);
    return {
      ...info,
      id: p.id,
      roadmap: p.roadmap === null ? null : roadmapSchema.parse(p.roadmap),
    };
  } catch {
    return null;
  }
}
export const progressKey = (p) =>
  p?.roadmap ? "ascent-progress-" + p.id : LEGACY_KEY;
export function saveProfile(info, roadmap) {
  const p = { ...info, id: crypto.randomUUID(), roadmap };
  activateProfile(p);

  return p;
}
const ARCHIVE_KEY = "ascent-profiles-v2";
export function profiles() {
  try {
    return JSON.parse(localStorage.getItem(ARCHIVE_KEY) || "[]").filter(
      (p) =>
        p &&
        typeof p.id === "string" &&
        /^[a-z0-9-]{1,80}$/.test(p.id) &&
        typeof p.name === "string" &&
        profileSchema.safeParse(p).success &&
        (p.roadmap === null || roadmapSchema.safeParse(p.roadmap).success),
    );
  } catch {
    return [];
  }
}
export function activateProfile(p) {
  const all = profiles().filter(
    (x) => x.id !== p.id && (p.roadmap !== null || x.roadmap !== null),
  );
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify([p, ...all]));
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}
