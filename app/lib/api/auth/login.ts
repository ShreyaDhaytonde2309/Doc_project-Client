import type { Role, User } from "../../../types";

import { apiFetch } from "../client";

export async function login(username: string, password: string, portal: Role, rememberMe = false): Promise<User> {
  return apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password, rememberMe, portal }),
  });
}
