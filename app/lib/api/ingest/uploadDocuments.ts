import { API_URL, ApiError } from "../client";

export interface UploadDocumentsResult {
  uploaded: { id: number; name: string }[];
  failed: { originalName: string; error: string }[];
}

export async function uploadDocuments(files: File[]): Promise<UploadDocumentsResult> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const response = await fetch(`${API_URL}/api/ingest`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(body.error || "Upload failed. Please try again.");
  }

  return body;
}
