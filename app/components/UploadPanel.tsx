"use client";

import { Card, toast } from "@heroui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

import { ACCEPTED_EXTENSIONS, MAX_BATCH_FILES } from "../constants/upload";

import { uploadDocuments } from "../lib/api";

export default function UploadPanel() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [isDragging, setIsDragging] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: uploadDocuments,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);

    if (files.length > MAX_BATCH_FILES) {
      toast.danger(`You can upload up to ${MAX_BATCH_FILES} files at once.`);
      return;
    }

    try {
      const result = await uploadMutation.mutateAsync(files);

      if (result.uploaded.length > 0) {
        toast.success(`Uploaded ${result.uploaded.length} file(s). Processing has started in the background.`);
      }

      for (const failure of result.failed) {
        toast.danger(`${failure.originalName}: ${failure.error}`);
      }
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    handleFiles(fileList);
    e.target.value = "";
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!uploadMutation.isPending) setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (uploadMutation.isPending) return;
    handleFiles(e.dataTransfer.files);
  }

  return (
    <Card variant="secondary" className="bg-gray-100 border-2">
      <Card.Content className="p-0">
        <div
          role="button"
          tabIndex={0}
          aria-disabled={uploadMutation.isPending}
          onClick={() => !uploadMutation.isPending && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!uploadMutation.isPending) fileInputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer
            ${isDragging ? "border-indigo-400 bg-indigo-50" : "border-gray-300 bg-gray-50"}
            ${uploadMutation.isPending ? "opacity-60 cursor-not-allowed" : "hover:border-indigo-300 hover:bg-gray-100"}`}
        >
          <UploadCloud size={28} className={isDragging ? "text-indigo-500" : "text-gray-400"} />

          <p className="text-sm">
            <span className="font-medium text-gray-900">
              {uploadMutation.isPending ? "Uploading..." : "Click to upload"}
            </span>{" "}
            {!uploadMutation.isPending && <span className="text-gray-500">or drag and drop</span>}
          </p>
          <p className="text-xs text-gray-400">PDF, DOCX, PPTX, XLSX or HTML · Up to {MAX_BATCH_FILES} files, 25MB each</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          className="hidden"
          onChange={handleFileChange}
        />
      </Card.Content>
    </Card>
  );
}
