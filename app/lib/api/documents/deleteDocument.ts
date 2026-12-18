import { apiFetch } from "../client";

export async function deleteDocument(id: number): Promise<void> {
  await apiFetch(`/api/documents/${id}`, { method: "DELETE" });
}
