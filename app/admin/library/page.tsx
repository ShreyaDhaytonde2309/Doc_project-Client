"use client";

import { toast } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { User } from "../../types";

import { deleteDocument, listDocuments } from "../../lib/api";

import AppShell from "../../components/AppShell";
import DocumentList from "../../components/DocumentList";
import RequireRole from "../../components/RequireRole";

export default function AdminLibraryPage() {
  return <RequireRole allowedRoles={["admin"]}>{(user) => <AdminLibrary user={user} />}</RequireRole>;
}

function AdminLibrary({ user }: { user: User }) {
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: listDocuments,
    refetchInterval: (query) => (query.state.data?.some((doc) => doc.status === "pending") ? 2000 : false),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });

  async function handleDelete(id: number) {
    const name = documents.find((doc) => doc.id === id)?.name ?? "this document";
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;

    try {
      await deleteMutation.mutateAsync(id);
      toast.success(`Deleted "${name}".`);
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : "Failed to delete document.");
    }
  }

  return (
    <AppShell user={user}>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
        <div>
          <h1 className="text-xl font-semibold">Document Library</h1>
          <p className="text-sm text-current/60">View, download, or delete any uploaded document.</p>
        </div>
        <DocumentList documents={documents} isLoading={isLoading} canDelete showChunkCount onDelete={handleDelete} showStatus />
      </div>
    </AppShell>
  );
}
