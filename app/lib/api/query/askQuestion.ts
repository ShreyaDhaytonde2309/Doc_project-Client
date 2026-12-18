import type { Citation } from "../../../types";

import { apiFetch } from "../client";

export async function askQuestion(question: string): Promise<{ answer: string; citations: Citation[] }> {
  return apiFetch("/api/query", {
    method: "POST",
    body: JSON.stringify({ question }),
  });
}
