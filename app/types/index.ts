export type Role = "admin" | "employee";

export interface User {
  username: string;
  role: Role;
}

export type DocumentStatus = "pending" | "processed" | "failed";

export interface DocumentItem {
  id: number;
  name: string;
  chunkCount: number;
  fileSize: number;
  uploadedAt: string;
  status: DocumentStatus;
  errorMessage: string | null;
}

export interface Citation {
  document: string;
  page: number | string | null;
  heading: string | null;
  text: string;
  matchPercent?: number;
}

export interface ChatMessage {
  id: string;
  question: string;
  answer: string;
  citations: Citation[];
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

export type DocumentPreview =
  | { kind: "pdf"; blob: Blob }
  | { kind: "docx"; blob: Blob }
  | { kind: "xlsx"; blob: Blob }
  | { kind: "html"; text: string }
  | { kind: "unsupported" };

export type ChatSessionsContextValue = {
  sessions: ChatSession[];
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  startNewChat: () => void;
  recordMessage: (sessionId: string, question: string, answer: string, citations: ChatMessage["citations"]) => void;
};
