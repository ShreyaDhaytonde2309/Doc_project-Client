import type { DocumentPreview } from "../../../types";

import { ApiError } from "../client";
import { getViewUrlById, toDocumentPreview } from "../documents.helpers";

export async function fetchDocumentPreviewById(id: number, name: string): Promise<DocumentPreview> {
  const response = await fetch(getViewUrlById(id), { credentials: "include" });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.error || "This document could not be opened.");
  }

  return await toDocumentPreview(await response.blob(), name);
}
