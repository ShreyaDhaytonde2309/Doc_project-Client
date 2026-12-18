import { apiFetch } from "../client";

export async function logout(): Promise<void> {
  await apiFetch("/api/auth/logout", { method: "POST" });
}
