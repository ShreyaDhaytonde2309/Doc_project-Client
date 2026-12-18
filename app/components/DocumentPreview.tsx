"use client";

import { Spinner } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileWarning } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { fetchDocumentPreview, fetchDocumentPreviewById, getDownloadUrl, getDownloadUrlById } from "../lib/api";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function readableTextColor(hexRgb: string): string {
  const r = parseInt(hexRgb.slice(0, 2), 16);
  const g = parseInt(hexRgb.slice(2, 4), 16);
  const b = parseInt(hexRgb.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#111827" : "#ffffff";
}

function cellFillStyle(cell: import("xlsx").CellObject | undefined): string {
  const fill = cell?.s;
  if (!fill || fill.patternType !== "solid" || !fill.fgColor?.rgb) return "";

  const rgb = fill.fgColor.rgb;
  return `background:#${rgb}; color:${readableTextColor(rgb)};`;
}

function buildSheetGridHtml(XLSXUtils: typeof import("xlsx").utils, sheet: import("xlsx").WorkSheet): string {
  const ref = sheet["!ref"];
  if (!ref) return `<p style="padding:16px;color:#6b7280;">This sheet is empty.</p>`;

  const range = XLSXUtils.decode_range(ref);
  const merges = sheet["!merges"] ?? [];

  const spanByAddr = new Map<string, { rowspan: number; colspan: number }>();
  const skipAddrs = new Set<string>();

  for (const merge of merges) {
    const masterAddr = XLSXUtils.encode_cell({ r: merge.s.r, c: merge.s.c });
    spanByAddr.set(masterAddr, {
      rowspan: merge.e.r - merge.s.r + 1,
      colspan: merge.e.c - merge.s.c + 1,
    });

    for (let r = merge.s.r; r <= merge.e.r; r++) {
      for (let c = merge.s.c; c <= merge.e.c; c++) {
        const addr = XLSXUtils.encode_cell({ r, c });
        if (addr !== masterAddr) skipAddrs.add(addr);
      }
    }
  }

  const gridline = "box-shadow: inset -1px -1px 0 0 #d1d5db;";
  const headerCell = `${gridline} background:#f3f4f6; font-weight:600; text-align:center; color:#374151; position:sticky; padding:4px 8px; font-size:12px;`;
  const dataCell = `${gridline} padding:4px 8px; font-size:13px; white-space:nowrap; background:#fff;`;

  let html = `<table style="border-collapse:separate; border-spacing:0; font-family:inherit;"><tbody>`;

  html += `<tr><th style="${headerCell} top:0; left:0; z-index:3; min-width:44px;"></th>`;
  for (let c = range.s.c; c <= range.e.c; c++) {
    html += `<th style="${headerCell} top:0; z-index:2; min-width:96px;">${escapeHtml(XLSXUtils.encode_col(c))}</th>`;
  }
  html += `</tr>`;

  for (let r = range.s.r; r <= range.e.r; r++) {
    html += `<tr><th style="${headerCell} left:0; z-index:1;">${r + 1}</th>`;

    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSXUtils.encode_cell({ r, c });
      if (skipAddrs.has(addr)) continue;

      const span = spanByAddr.get(addr);
      const attrs = span ? ` rowspan="${span.rowspan}" colspan="${span.colspan}"` : "";

      const cell = sheet[addr];
      const displayValue = cell ? String(cell.w ?? cell.v ?? "") : "";
      const align = cell?.t === "n" ? "right" : "left";
      const fillStyle = cellFillStyle(cell);

      html += `<td${attrs} style="${dataCell} text-align:${align}; ${fillStyle}">${escapeHtml(displayValue)}</td>`;
    }

    html += `</tr>`;
  }

  html += `</tbody></table>`;
  return html;
}

export default function DocumentPreview({
  name,
  id,
  page,
  heading,
  className = "",
}: {
  name: string;
  id?: number;
  page?: string | number | null;
  heading?: string | null;
  className?: string;
}) {
  const pageString = page != null ? String(page) : null;
  const pageNumber = pageString && /^\d+$/.test(pageString) && Number(pageString) > 0 ? Number(pageString) : null;
  const downloadUrl = id != null ? getDownloadUrlById(id) : getDownloadUrl(name);

  const { data, isLoading, error } = useQuery({
    queryKey: id != null ? ["document-preview", "id", id] : ["document-preview", "name", name],
    queryFn: () => (id != null ? fetchDocumentPreviewById(id, name) : fetchDocumentPreview(name)),
    retry: false,
  });
  const docxContainerRef = useRef<HTMLDivElement>(null);
  const xlsxContainerRef = useRef<HTMLDivElement>(null);

  const xlsxWorkbookRef = useRef<import("xlsx").WorkBook | null>(null);
  const xlsxUtilsRef = useRef<typeof import("xlsx").utils | null>(null);
  const [xlsxSheetNames, setXlsxSheetNames] = useState<string[]>([]);
  const [xlsxActiveSheet, setXlsxActiveSheet] = useState(0);

  const pdfObjectUrl = useMemo(() => (data?.kind === "pdf" ? URL.createObjectURL(data.blob) : null), [data]);
  const pdfSrc = pdfObjectUrl && pageNumber ? `${pdfObjectUrl}#page=${pageNumber}` : pdfObjectUrl;

  useEffect(() => {
    return () => {
      if (pdfObjectUrl) URL.revokeObjectURL(pdfObjectUrl);
    };
  }, [pdfObjectUrl]);

  useEffect(() => {
    if (data?.kind !== "docx" || !docxContainerRef.current) return;

    let cancelled = false;
    const container = docxContainerRef.current;

    import("docx-preview").then(({ renderAsync }) => {
      if (cancelled) return;

      renderAsync(data.blob, container).then(() => {
        if (cancelled || !heading) return;

        const normalize = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim().toLowerCase();
        const target = normalize(heading);
        const candidates = container.querySelectorAll("p, h1, h2, h3, h4, h5, h6");

        for (const candidate of candidates) {
          if (normalize(candidate.textContent) === target) {
            candidate.scrollIntoView({ behavior: "smooth", block: "start" });
            break;
          }
        }
      });
    });

    return () => {
      cancelled = true;
    };
  }, [data, heading]);

  useEffect(() => {
    if (data?.kind !== "xlsx") return;

    let cancelled = false;

    data.blob.arrayBuffer().then((buffer) => {
      if (cancelled) return;

      import("xlsx").then(({ read, utils }) => {
        if (cancelled) return;

        xlsxWorkbookRef.current = read(buffer, { type: "array", cellStyles: true });
        xlsxUtilsRef.current = utils;

        const sheetNames = xlsxWorkbookRef.current.SheetNames;
        setXlsxSheetNames(sheetNames);

        const citedSheet = pageString
          ? sheetNames.findIndex((sheetName) => sheetName.toLowerCase() === pageString.toLowerCase())
          : -1;
        setXlsxActiveSheet(citedSheet >= 0 ? citedSheet : 0);
      });
    });

    return () => {
      cancelled = true;
    };
  }, [data, pageString]);

  useEffect(() => {
    const workbook = xlsxWorkbookRef.current;
    const utils = xlsxUtilsRef.current;
    if (!workbook || !utils || !xlsxContainerRef.current) return;

    const sheetName = xlsxSheetNames[xlsxActiveSheet];
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) return;

    xlsxContainerRef.current.innerHTML = buildSheetGridHtml(utils, sheet);
  }, [xlsxSheetNames, xlsxActiveSheet]);

  return (
    <div className={`flex min-h-0 flex-1 flex-col overflow-auto rounded-xl border border-black/5 bg-white ${className}`}>
      {isLoading && (
        <div className="flex flex-1 items-center justify-center p-8">
          <Spinner size="lg" color="accent" />
        </div>
      )}

      {error && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
          <FileWarning size={28} className="text-rose-500" />
          <p className="text-sm text-current/70">
            {error instanceof Error ? error.message : "This document could not be opened."}
          </p>
        </div>
      )}

      {data?.kind === "unsupported" && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <FileWarning size={28} className="opacity-50" />
          <p className="text-sm text-current/70">
            Preview isn&apos;t available for this file type yet. Download it to view the full content.
          </p>
          <a href={downloadUrl} className="button button--primary button--sm">
            <Download size={14} />
            Download
          </a>
        </div>
      )}

      {data?.kind === "pdf" && pdfSrc && (
        <iframe key={pdfSrc} title={name} src={pdfSrc} className="h-full min-h-[70vh] w-full" />
      )}

      {data?.kind === "html" && (
        <iframe
          title={name}
          srcDoc={data.text}
          sandbox=""
          className="h-full min-h-[70vh] w-full bg-white"
        />
      )}

      <div ref={docxContainerRef} className={data?.kind === "docx" ? "docx-viewer p-6" : "hidden"} />

      {data?.kind === "xlsx" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div ref={xlsxContainerRef} className="flex-1 overflow-auto" />

          {xlsxSheetNames.length > 1 && (
            <div className="flex shrink-0 gap-1 overflow-x-auto border-t border-black/5 bg-gray-50 p-1.5">
              {xlsxSheetNames.map((sheetName, index) => (
                <button
                  key={sheetName}
                  onClick={() => setXlsxActiveSheet(index)}
                  className={`shrink-0 rounded px-3 py-1 text-xs font-medium ${
                    index === xlsxActiveSheet ? "bg-white shadow-sm" : "text-current/60 hover:bg-white/60"
                  }`}
                >
                  {sheetName}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
