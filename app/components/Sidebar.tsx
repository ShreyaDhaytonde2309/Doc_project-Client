"use client";

import { FileText, MessageSquarePlus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import type { Role } from "../types";

import { NAV_LINKS } from "../constants/navigation";
import { ROUTES } from "../constants/routes";

import { useChatSessions } from "../lib/chatSessions";


export default function Sidebar({ role }: { role: Role }) {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-black/5 bg-white/50 px-3 py-6">
      {role === "employee" ? <EmployeeNav /> : <AdminNav />}
    </aside>
  );
}

function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {NAV_LINKS.admin.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            pathname === href
              ? "bg-gradient-to-r from-indigo-500/10 to-rose-500/10 text-indigo-600"
              : "text-current/60 hover:bg-black/5 hover:text-current"
          }`}
        >
          <Icon size={17} />
          {label}
        </Link>
      ))}
    </nav>
  );
}

function EmployeeNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { sessions, activeId, setActiveId, startNewChat } = useChatSessions();

  function handleNewChat() {
    startNewChat();
    router.push(ROUTES.CHAT);
  }

  function handleSelectSession(id: string) {
    setActiveId(id);
    router.push(ROUTES.CHAT);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav className="flex flex-col gap-1">
        <Link
          href={ROUTES.LIBRARY}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            pathname === ROUTES.LIBRARY
              ? "bg-gradient-to-r from-indigo-500/10 to-rose-500/10 text-indigo-600"
              : "text-current/60 hover:bg-black/5 hover:text-current"
          }`}
        >
          <FileText size={17} />
          Document Library
        </Link>
      </nav>

      <div className="my-4 border-t border-black/10" />

      <button
        onClick={handleNewChat}
        className="mb-3 flex items-center gap-2.5 rounded-xl border border-black/10 px-3 py-2.5 text-left text-sm font-medium text-current/70 transition hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-current"
      >
        <MessageSquarePlus size={17} />
        New chat
      </button>

      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        <span className="px-3 pb-1 text-xs font-semibold tracking-wide text-current/40 uppercase">Recent chats</span>
        {sessions.length === 0 && <p className="px-3 py-1 text-xs text-current/40">No chats yet.</p>}
        {sessions.map((session) => (
          <button
            key={session.id}
            onClick={() => handleSelectSession(session.id)}
            className={`truncate rounded-xl px-3 py-2 text-left text-sm transition ${
              session.id === activeId && pathname === ROUTES.CHAT
                ? "bg-gradient-to-r from-indigo-500/10 to-rose-500/10 text-indigo-600"
                : "text-current/70 hover:bg-black/5"
            }`}
          >
            {session.title}
          </button>
        ))}
      </div>
    </div>
  );
}
