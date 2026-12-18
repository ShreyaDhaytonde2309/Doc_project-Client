import { File, FileCode, FilePenLine, FileText, type LucideIcon, Presentation, Sheet } from "lucide-react";

export function getFileIcon(name: string): { Icon: LucideIcon; colorClass: string; bgClass: string } {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";

  switch (ext) {
    case "pdf":
      return { Icon: FileText, colorClass: "text-rose-600", bgClass: "bg-rose-500/10" };
    case "docx":
      return { Icon: FilePenLine, colorClass: "text-blue-600", bgClass: "bg-blue-500/10" };
    case "xlsx":
    case "csv":
      return { Icon: Sheet, colorClass: "text-emerald-600", bgClass: "bg-emerald-500/10" };
    case "pptx":
      return { Icon: Presentation, colorClass: "text-orange-600", bgClass: "bg-orange-500/10" };
    case "html":
      return { Icon: FileCode, colorClass: "text-purple-600", bgClass: "bg-purple-500/10" };
    case "txt":
      return { Icon: FileText, colorClass: "text-slate-600", bgClass: "bg-slate-500/10" };
    default:
      return { Icon: File, colorClass: "text-current/60", bgClass: "bg-current/5" };
  }
}
