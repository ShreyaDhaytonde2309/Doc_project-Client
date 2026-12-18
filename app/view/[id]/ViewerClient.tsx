"use client";

import { ArrowLeft, Download } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import type { User } from "../../types";

import { getDownloadUrlById } from "../../lib/api";

import AppShell from "../../components/AppShell";
import DocumentPreview from "../../components/DocumentPreview";
import RequireRole from "../../components/RequireRole";

export default function ViewerClient({ id }: { id: number }) {
  return <RequireRole allowedRoles={["admin", "employee"]}>{(user) => <Viewer id={id} user={user} />}</RequireRole>;
}

function Viewer({ id, user }: { id: number; user: User }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const name = searchParams.get("name") ?? "Document";
  const pageParam = searchParams.get("page");
  const headingParam = searchParams.get("heading");

  return (
    <AppShell user={user}>
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => router.back()}
              aria-label="Back"
              className="button button--outline button--sm button--icon-only"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="truncate text-lg font-semibold">{name}</h1>
          </div>
          <a href={getDownloadUrlById(id)} className="button button--outline button--sm shrink-0">
            <Download size={14} />
            Download
          </a>
        </div>

        <DocumentPreview id={id} name={name} page={pageParam} heading={headingParam} className="min-h-[70vh]" />
      </div>
    </AppShell>
  );
}
