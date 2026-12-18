"use client";

import { Download, X } from "lucide-react";

import { getDownloadUrl } from "../lib/api";

import DocumentPreview from "./DocumentPreview";

export default function DocumentPreviewModal({
  document: documentName,
  page,
  heading,
  onClose,
}: {
  document: string;
  page?: string | number | null;
  heading?: string | null;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative flex h-full max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-black/5 px-5 py-3.5">
          <h2 className="truncate text-lg font-semibold">{documentName}</h2>
          <div className="flex shrink-0 items-center gap-2">
            <a href={getDownloadUrl(documentName)} className="button button--outline button--sm">
              <Download size={14} />
              Download
            </a>
            <button
              onClick={onClose}
              aria-label="Close"
              className="button button--outline button--sm button--icon-only"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <DocumentPreview name={documentName} page={page} heading={heading} className="min-h-0 flex-1 rounded-none border-none" />
      </div>
    </div>
  );
}
