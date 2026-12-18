"use client";

import { useQuery } from "@tanstack/react-query";
import { Database, FileStack, HardDrive } from "lucide-react";

import type { User } from "../../types";

import { ACCENT_CLASSES } from "../../constants/styles";

import { listDocuments } from "../../lib/api";
import { formatFileSize } from "../../lib/format";

import AppShell from "../../components/AppShell";
import RequireRole from "../../components/RequireRole";
import UploadPanel from "../../components/UploadPanel";

export default function AdminUploadsPage() {
  return <RequireRole allowedRoles={["admin"]}>{(user) => <AdminUploads user={user} />}</RequireRole>;
}

function AdminUploads({ user }: { user: User }) {
  const { data: documents = [] } = useQuery({
    queryKey: ["documents"],
    queryFn: listDocuments,
  });

  const totalChunks = documents.reduce((sum, doc) => sum + doc.chunkCount, 0);
  const totalSize = documents.reduce((sum, doc) => sum + doc.fileSize, 0);

  const stats = [
    { label: "Documents", value: documents.length, icon: FileStack, accent: "indigo" as const },
    { label: "Chunks indexed", value: totalChunks, icon: Database, accent: "rose" as const },
    { label: "Total size", value: formatFileSize(totalSize), icon: HardDrive, accent: "emerald" as const },
  ];

  return (
    <AppShell user={user}>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
        <div>
          <h1 className="text-xl font-semibold">Uploads</h1>
          <p className="text-sm text-current/60">Upload documents for employees to search and ask questions about.</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {stats.map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className={`rounded-2xl border p-4 ${ACCENT_CLASSES[accent].card}`}>
              <Icon size={18} className={ACCENT_CLASSES[accent].icon} />
              <p className="mt-2 text-lg font-bold">{value}</p>
              <p className="text-xs text-current/60">{label}</p>
            </div>
          ))}
        </div>

        <UploadPanel />
      </div>
    </AppShell>
  );
}
