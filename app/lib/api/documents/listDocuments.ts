import type { DocumentItem } from "../../../types";

import { apiFetch } from "../client";

export async function listDocuments(): Promise<DocumentItem[]> {
  const { documents } = await apiFetch<{ documents: DocumentItem[] }>("/api/documents");
  return documents;
}
