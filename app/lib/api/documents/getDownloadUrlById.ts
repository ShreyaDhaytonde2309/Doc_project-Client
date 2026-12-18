import { API_URL } from "../client";

export function getDownloadUrlById(id: number): string {
  return `${API_URL}/api/documents/${id}/download`;
}
