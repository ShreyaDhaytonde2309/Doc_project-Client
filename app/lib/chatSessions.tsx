"use client";

import { createContext, useCallback, useContext, useState } from "react";

import type { ChatMessage, ChatSession, ChatSessionsContextValue } from "../types";

import { CHAT_SESSIONS_STORAGE_KEY, MAX_CHAT_SESSIONS } from "../constants/chat";

function sessionTitle(question: string): string {
  return question.length > 42 ? `${question.slice(0, 42)}…` : question;
}

function loadSessions(): ChatSession[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CHAT_SESSIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions: ChatSession[]): void {
  window.localStorage.setItem(CHAT_SESSIONS_STORAGE_KEY, JSON.stringify(sessions.slice(0, MAX_CHAT_SESSIONS)));
}

const ChatSessionsContext = createContext<ChatSessionsContextValue | null>(null);

export function ChatSessionsProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions());
  const [activeId, setActiveId] = useState<string | null>(null);

  const startNewChat = useCallback(() => setActiveId(null), []);

  const recordMessage = useCallback(
    (sessionId: string, question: string, answer: string, citations: ChatMessage["citations"]) => {
      setSessions((prev) => {
        const existing = prev.find((session) => session.id === sessionId);
        const order = existing?.messages.length ?? 0;
        const message: ChatMessage = { id: `${sessionId}-${order}`, question, answer, citations, timestamp: order };

        const updated: ChatSession = existing
          ? { ...existing, messages: [...existing.messages, message] }
          : { id: sessionId, title: sessionTitle(question), messages: [message] };

        const next = [updated, ...prev.filter((session) => session.id !== sessionId)].slice(0, MAX_CHAT_SESSIONS);
        saveSessions(next);
        return next;
      });
      setActiveId(sessionId);
    },
    [],
  );

  return (
    <ChatSessionsContext.Provider value={{ sessions, activeId, setActiveId, startNewChat, recordMessage }}>
      {children}
    </ChatSessionsContext.Provider>
  );
}

export function useChatSessions(): ChatSessionsContextValue {
  const ctx = useContext(ChatSessionsContext);
  if (!ctx) throw new Error("useChatSessions must be used within a ChatSessionsProvider");
  return ctx;
}
