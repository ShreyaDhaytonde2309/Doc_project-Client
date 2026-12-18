import type { DocumentPreview } from "../../types";

import { API_URL } from "./client";

export function getViewUrl(name: string): string {
  return `${API_URL}/api/documents/by-name/${encodeURIComponent(name)}/view`;
}

export function getViewUrlById(id: number): string {
  return `${API_URL}/api/documents/${id}/view`;
}

export async function toDocumentPreview(blob: Blob, name: string): Promise<DocumentPreview> {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";

  if (extension === "pdf" || extension === "pptx") return { kind: "pdf", blob };
  if (extension === "docx") return { kind: "docx", blob };
  if (extension === "xlsx") return { kind: "xlsx", blob };
  if (extension === "html") return { kind: "html", text: await blob.text() };
  return { kind: "unsupported" };
}
