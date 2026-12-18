import { ROUTES } from "../../constants/routes";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const SESSION_CHECK_PATHS = new Set(["/api/auth/me", "/api/auth/login"]);
export const SESSION_EXPIRED_KEY = "sessionExpired";

export class ApiError extends Error {}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    if (response.status === 401 && !SESSION_CHECK_PATHS.has(path) && typeof window !== "undefined") {
      window.sessionStorage.setItem(SESSION_EXPIRED_KEY, "1");
      window.location.href = ROUTES.LOGIN;
    }

    throw new ApiError(body.error || "Something went wrong. Please try again.");
  }

  return response.json();
}

export { API_URL };
