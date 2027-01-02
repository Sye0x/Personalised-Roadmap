export const apiConfig = Object.freeze({
  baseURL: (
    import.meta.env.VITE_API_URL || "http://localhost:4000/api"
  ).replace(/\/+$/, ""),
  timeout: 20000,
  sessionKey: "ascent-api-session-v1",
});
