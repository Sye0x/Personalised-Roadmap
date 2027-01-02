import { apiConfig } from "../config/api.js";
export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(apiConfig.sessionKey));
  } catch {
    return null;
  }
}
export function setSession(session) {
  if (session)
    sessionStorage.setItem(apiConfig.sessionKey, JSON.stringify(session));
  else sessionStorage.removeItem(apiConfig.sessionKey);
}
async function request(path, { method = "GET", body, token } = {}) {
  let response;
  try {
    response = await fetch(apiConfig.baseURL + path, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(apiConfig.timeout),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the API. Check your connection and try again.",
      0,
    );
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true)
    throw new ApiError(
      result?.message || "Unexpected API response",
      response.status,
      result?.errors || [],
    );
  return result.data;
}
let refreshing;
async function renew() {
  if (!refreshing) {
    const old = getSession();
    refreshing = (async () => {
      try {
        const next = await request("/auth/refresh", {
          method: "POST",
          body: { refreshToken: old?.refreshToken },
        });
        if (getSession()?.refreshToken !== old?.refreshToken)
          throw new ApiError("Session changed", 401);
        setSession(next);
        return next.accessToken;
      } catch (e) {
        if (
          e.status === 401 &&
          getSession()?.refreshToken === old?.refreshToken
        ) {
          setSession(null);
          window.dispatchEvent(new Event("ascent-session-expired"));
        }
        throw e;
      }
    })().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}
export async function api(path, options = {}) {
  if (options.public) return request(path, options);
  const session = getSession();
  if (!session) throw new ApiError("Sign in required", 401);
  try {
    return await request(path, { ...options, token: session.accessToken });
  } catch (e) {
    if (e.status !== 401) throw e;
    const current = getSession();
    if (!current || current.user._id !== session.user._id)
      throw new ApiError("Session changed", 401);
    const token =
      current.accessToken !== session.accessToken
        ? current.accessToken
        : await renew();
    return request(path, { ...options, token });
  }
}
export function errorText(e) {
  return [
    e?.message,
    ...(e?.errors || []).map((x) =>
      [x.field, x.message].filter(Boolean).join(": "),
    ),
  ]
    .filter(Boolean)
    .join(" · ");
}
