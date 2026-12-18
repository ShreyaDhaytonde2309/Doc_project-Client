import { API_URL } from "../client";

export function getDownloadUrl(name: string): string {
  return `${API_URL}/api/documents/by-name/${encodeURIComponent(name)}/download`;
}
