"use client";

import { Button, Card, EmptyState, Spinner } from "@heroui/react";
import { Download, Eye, FileText, Trash2 } from "lucide-react";
import Link from "next/link";

import type { DocumentItem, DocumentStatus } from "../types";

import { getDownloadUrlById } from "../lib/api";
import { getFileIcon } from "../lib/fileIcons";
import { formatDate, formatFileSize } from "../lib/format";

const STATUS_BADGE_CLASSES: Record<DocumentStatus, string> = {
  pending: "bg-amber-500/10 text-amber-600",
  processed: "bg-emerald-500/10 text-emerald-600",
  failed: "bg-rose-500/10 text-rose-600",
};

const STATUS_LABELS: Record<DocumentStatus, string> = {
  pending: "Pending",
  processed: "Processed",
  failed: "Failed",
};

export default function DocumentList({
  documents,
  isLoading,
  canDelete,
  showChunkCount = false,
  onDelete,
  showStatus = false,
}: {
  documents: DocumentItem[];
  isLoading: boolean;
  canDelete: boolean;
  showChunkCount?: boolean;
  onDelete?: (id: number) => void;
  showStatus?: boolean;
}) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" color="accent" />
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <EmptyState.Root className="py-12 text-center">
        <FileText size={32} className="mx-auto mb-2 opacity-50" />
        <p className="text-sm text-current/70">No documents have been uploaded yet.</p>
      </EmptyState.Root>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {documents.map((doc) => {
        const { Icon, colorClass, bgClass } = getFileIcon(doc.name);

        return (
          <Card key={doc.id} variant="secondary" className="animate-fade-in bg-gray-100 border-2 border-indigo-100">
            <Card.Content className="flex flex-col gap-2">
              <div className="flex items-start gap-2.5">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${bgClass}`}>
                  <Icon size={17} className={colorClass} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold" title={doc.name}>
                    {doc.name}
                  </p>
                  <p className="text-xs text-current/50">{formatDate(doc.uploadedAt)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-current/50">
                <span>
                  {formatFileSize(doc.fileSize)}
                  {showChunkCount && doc.status === "processed" && ` · ${doc.chunkCount} chunks`}
                </span>
                {showStatus && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${STATUS_BADGE_CLASSES[doc.status]}`}
                    title={doc.status === "failed" ? doc.errorMessage ?? undefined : undefined}
                  >
                    {STATUS_LABELS[doc.status]}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  href={`/view/${doc.id}?name=${encodeURIComponent(doc.name)}`}
                  className="button button--accent-soft button--sm button--icon-only"
                  aria-label={`View ${doc.name}`}
                >
                  <Eye size={14} />
                </Link>
                <a
                  href={getDownloadUrlById(doc.id)}
                  className="button button--success-soft button--sm button--icon-only"
                  aria-label={`Download ${doc.name}`}
                >
                  <Download size={14} />
                </a>
                {canDelete && (
                  <Button
                    variant="danger-soft"
                    size="sm"
                    isIconOnly
                    aria-label={`Delete ${doc.name}`}
                    onPress={() => onDelete?.(doc.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
            </Card.Content>
          </Card>
        );
      })}
    </div>
  );
}
