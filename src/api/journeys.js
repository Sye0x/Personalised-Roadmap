import { api } from "./client.js";
export const listJourneys = () => api("/journeys");
export const getJourney = (id) => api("/journeys/" + id);
export const createJourney = (body) =>
  api("/journeys", { method: "POST", body });
export const saveJourney = ({ id, ...body }) =>
  api("/journeys/" + id, { method: "PUT", body });
export const selectJourney = (id) =>
  api("/roadmaps/" + id + "/select", { method: "POST" });
export const exportBackup = () => api("/backups");
export const restoreBackup = (body) =>
  api("/backups/restore", { method: "POST", body });
