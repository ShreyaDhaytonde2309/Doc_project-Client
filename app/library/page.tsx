"use client";

import { useQuery } from "@tanstack/react-query";

import type { User } from "../types";

import { listDocuments } from "../lib/api";

import AppShell from "../components/AppShell";
import DocumentList from "../components/DocumentList";
import RequireRole from "../components/RequireRole";

export default function LibraryPage() {
  return <RequireRole allowedRoles={["employee"]}>{(user) => <Library user={user} />}</RequireRole>;
}

function Library({ user }: { user: User }) {
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: listDocuments,
  });

  const processedDocuments = documents.filter((doc) => doc.status === "processed");

  return (
    <AppShell user={user}>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
        <div>
          <h1 className="text-xl font-semibold">Document Library</h1>
          <p className="text-sm text-current/60">Documents uploaded by your admin. View or download any file.</p>
        </div>
        <DocumentList documents={processedDocuments} isLoading={isLoading} canDelete={false} />
      </div>
    </AppShell>
  );
}
