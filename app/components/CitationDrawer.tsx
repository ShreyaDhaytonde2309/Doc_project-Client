"use client";

import { X } from "lucide-react";
import { useState } from "react";

import type { Citation } from "../types";

import { getFileIcon } from "../lib/fileIcons";

import DocumentPreviewModal from "./DocumentPreviewModal";

export default function CitationDrawer({
  citations,
  onClose,
}: {
  citations: Citation[] | null;
  onClose: () => void;
}) {
  const [previewCitation, setPreviewCitation] = useState<Citation | null>(null);

  if (!citations || citations.length === 0) return null;

  const sortedCitations = [...citations].sort((a, b) => (b.matchPercent ?? 0) - (a.matchPercent ?? 0));

  return (
    <>
      <div className="flex h-full w-full max-w-sm shrink-0 flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 border-b border-black/5 px-4 py-3">
          <h2 className="text-sm font-semibold">Sources</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="button button--outline button--sm button--icon-only shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4">
          {sortedCitations.map((citation, index) => {
            const fileType = citation.document.split(".").pop()?.toUpperCase() ?? "";
            const { Icon, colorClass } = getFileIcon(citation.document);

            return (
              <button
                key={index}
                onClick={() => setPreviewCitation(citation)}
                className="flex cursor-pointer flex-col gap-2 rounded-xl border border-black/5 p-3 text-left transition hover:border-indigo-500/30 hover:bg-indigo-500/5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Icon size={16} className={`shrink-0 ${colorClass}`} />
                  <span className="truncate text-sm font-semibold">{citation.document}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-current/60">
                  {fileType && <span className="font-medium">{fileType}</span>}
                  {citation.matchPercent != null && (
                    <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 font-semibold text-indigo-600">
                      {citation.matchPercent}% match
                    </span>
                  )}
                  {citation.page != null && <span>p. {citation.page}</span>}
                  {citation.heading && <span className="truncate">{citation.heading}</span>}
                </div>

                <p className="line-clamp-2 text-left text-xs leading-relaxed text-current/70">{citation.text}</p>
              </button>
            );
          })}
        </div>
      </div>

      {previewCitation && (
        <DocumentPreviewModal
          document={previewCitation.document}
          page={previewCitation.page}
          heading={previewCitation.heading}
          onClose={() => setPreviewCitation(null)}
        />
      )}
    </>
  );
}
