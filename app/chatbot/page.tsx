"use client";

import { Button, TextArea } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { Citation, User } from "../types";

import { SUGGESTED_PROMPTS } from "../constants/chat";

import { askQuestion } from "../lib/api";
import { useChatSessions } from "../lib/chatSessions";
import { getFileIcon } from "../lib/fileIcons";

import AppShell from "../components/AppShell";
import CitationDrawer from "../components/CitationDrawer";
import RequireRole from "../components/RequireRole";

function createId(): string {
  return crypto.randomUUID();
}

function CitationStack({ citations, onOpen }: { citations: Citation[]; onOpen: () => void }) {
  if (citations.length === 1) {
    const topMatch = citations[0]?.matchPercent;
    const citation = citations[0];
    const { Icon, colorClass } = getFileIcon(citation.document);
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-xs text-current/70 transition hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-600"
      >
        <Icon size={12} className={`shrink-0 ${colorClass}`} />
        <span className="max-w-[140px] truncate">{citation.document}</span>
        {topMatch != null && (
          <span className="rounded-full bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600">
            {topMatch}%
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex items-center gap-2 rounded-full border border-black/10 py-1 pl-1.5 pr-3 text-xs text-current/70 transition hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-600"
    >
      <span className="flex items-center">
        {citations.slice(0, 3).map((citation, index) => {
          const { Icon, colorClass } = getFileIcon(citation.document);
          return (
            <span
              key={index}
              className="-ml-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-white bg-indigo-100 first:ml-0"
            >
              <Icon size={10} className={colorClass} />
            </span>
          );
        })}
      </span>
      <span>{citations.length} sources</span>
    </button>
  );
}

export default function ChatbotPage() {
  return <RequireRole allowedRoles={["employee"]}>{(user) => <Chatbot user={user} />}</RequireRole>;
}

function Chatbot({ user }: { user: User }) {
  const { sessions, activeId, recordMessage } = useChatSessions();
  const [question, setQuestion] = useState("");
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [activeCitations, setActiveCitations] = useState<Citation[] | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const askMutation = useMutation({ mutationFn: askQuestion });

  const activeSession = sessions.find((session) => session.id === activeId) ?? null;
  const messages = activeSession?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, pendingQuestion]);

  async function handleAsk(text?: string) {
    const trimmed = (text ?? question).trim();
    if (!trimmed || askMutation.isPending) return;

    const sessionId = activeId ?? createId();

    setQuestion("");
    setPendingQuestion(trimmed);

    try {
      const { answer, citations } = await askMutation.mutateAsync(trimmed);
      recordMessage(sessionId, trimmed, answer, citations);
    } catch (err) {
      recordMessage(
        sessionId,
        trimmed,
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
        [],
      );
    } finally {
      setPendingQuestion(null);
    }
  }

  return (
    <AppShell user={user}>
      <div className="flex min-h-0 flex-1 gap-4 overflow-hidden p-4">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-5">
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
              {messages.length === 0 && !pendingQuestion ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-rose-500">
                    <Sparkles size={22} className="text-white" />
                  </div>
                  <div>
                    <p className="font-semibold">Ask anything about your documents</p>
                    <p className="mt-1 text-sm text-current/50">Answers are grounded in what&apos;s been uploaded, with citations.</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleAsk(prompt)}
                        className="rounded-full border border-black/10 px-3.5 py-1.5 text-xs text-current/70 transition hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-600"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
              <div className="mt-auto flex flex-col gap-5">
                {messages.map((message) => (
                  <div key={message.id} className="flex flex-col gap-3 animate-fade-in">
                    <div className="flex items-start justify-end gap-2.5">
                      <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-indigo-500  px-4 py-2.5 text-sm text-white">
                        {message.question}
                      </div>
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/5 text-[11px] font-semibold">
                        {user.username.slice(0, 2).toUpperCase()}
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-rose-500">
                        <Sparkles size={13} className="text-white" />
                      </div>
                      <div className="max-w-[80%] rounded-2xl rounded-tl-sm border border-black/5 bg-white px-4 py-3 text-sm shadow-sm">
                        <p className="whitespace-pre-line">{message.answer}</p>

                        {message.citations.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-black/5 pt-2.5">
                            <CitationStack citations={message.citations} onOpen={() => setActiveCitations(message.citations)} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {pendingQuestion && (
                  <div className="flex flex-col gap-3 animate-fade-in">
                    <div className="flex items-start justify-end gap-2.5">
                      <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-indigo-500 to-indigo-600 px-4 py-2.5 text-sm text-white">
                        {pendingQuestion}
                      </div>
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/5 text-[11px] font-semibold">
                        {user.username.slice(0, 2).toUpperCase()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-rose-500">
                        <Sparkles size={13} className="text-white" />
                      </div>
                      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-black/5 bg-white px-4 py-3 shadow-sm">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current/40 [animation-delay:-0.3s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current/40 [animation-delay:-0.15s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current/40" />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
              )}
            </div>
          </div>

          <div className="border-t border-black/5 p-3">
            <div className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-black/10 bg-white p-2 shadow-sm focus-within:border-indigo-400/50 focus-within:ring-2 focus-within:ring-indigo-400/30">
              <TextArea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAsk();
                  }
                }}
                placeholder="Ask a question about your documents..."
                rows={1}
                maxLength={2000}
                fullWidth
                className="resize-none border-none bg-transparent px-2 py-1.5 shadow-none focus:ring-0"
              />
              <Button
                variant="primary"
                isIconOnly
                isDisabled={askMutation.isPending || !question.trim()}
                onPress={() => handleAsk()}
                aria-label="Send"
                className="shrink-0 rounded-xl"
              >
                <Send size={16} />
              </Button>
            </div>
          </div>
        </div>

        {activeCitations && <CitationDrawer citations={activeCitations} onClose={() => setActiveCitations(null)} />}
      </div>
    </AppShell>
  );
}
