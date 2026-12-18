import type { DocumentPreview } from "../../../types";

import { ApiError } from "../client";
import { getViewUrl, toDocumentPreview } from "../documents.helpers";

export async function fetchDocumentPreview(name: string): Promise<DocumentPreview> {
  const response = await fetch(getViewUrl(name), { credentials: "include" });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.error || "This document could not be opened.");
  }

  return await toDocumentPreview(await response.blob(), name);
}
