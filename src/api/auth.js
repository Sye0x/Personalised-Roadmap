import { api } from "./client.js";
export const register = (body) =>
  api("/auth/register", { method: "POST", body, public: true });
export const login = (body) =>
  api("/auth/login", { method: "POST", body, public: true });
export const me = () => api("/auth/me");
export const logout = () => api("/auth/logout", { method: "POST" });
