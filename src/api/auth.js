import { api } from "./client.js";
export const register = (body) =>
  api("/auth/register", { method: "POST", body, public: true });
export const login = (body) =>
  api("/auth/login", { method: "POST", body, public: true });
export const me = () => api("/auth/me");
export const logout = () => api("/auth/logout", { method: "POST" });
export const forgotPassword = (body) =>
  api("/auth/forgot-password", { method: "POST", body, public: true });
export const resetPassword = (body) =>
  api("/auth/reset-password", { method: "POST", body, public: true });
export const changePassword = (body) =>
  api("/auth/change-password", { method: "POST", body });
