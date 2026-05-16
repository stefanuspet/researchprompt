"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";

interface FileUploadProps {
  onUploadComplete: (videoUrl: string) => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  async function handleUpload(file: File) {
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("File terlalu besar. Maksimal 500MB.");
      return;
    }

    const allowedTypes = ["video/mp4", "video/quicktime", "video/webm"];
    if (!allowedTypes.includes(file.type)) {
      setError("Format tidak didukung. Gunakan MP4, MOV, atau WEBM.");
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(0);
    setFileName(file.name);

    try {
      const res = await fetch(
        `/api/r2/presigned-url?filename=${encodeURIComponent(file.name)}&contentType=${file.type}&fileSize=${file.size}`,
      );
      if (!res.ok) throw new Error("Gagal mendapatkan upload URL.");
      const { presignedUrl, publicUrl } = await res.json();

      await uploadWithProgress(file, presignedUrl, setProgress);
      onUploadComplete(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
      setFileName(null);
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }

  return (
    <div className="space-y-3">
      <div
        className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors"
        style={{ borderColor: "rgba(255,255,255,0.1)" }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => document.getElementById("video-input")?.click()}
      >
        <input
          id="video-input"
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
          }}
        />
        <Upload size={20} className="mx-auto mb-2 text-white/20" />
        <p className="text-white/40 text-sm">
          {uploading ? fileName : "Drag & drop video atau klik untuk pilih"}
        </p>
        <p className="text-white/20 text-xs mt-1">MP4, MOV, WEBM — Maks 500MB</p>
      </div>

      {uploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-white/40">
            <span>Mengupload...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {fileName && !uploading && !error && (
        <div className="flex items-center gap-2 text-xs text-green-400">
          <span>Upload selesai: {fileName}</span>
          <button
            onClick={() => {
              setFileName(null);
              onUploadComplete("");
            }}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  );
}

function uploadWithProgress(
  file: File,
  url: string,
  onProgress: (pct: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed: ${xhr.status}`));
    });

    xhr.addEventListener("error", () => reject(new Error("Network error")));
    xhr.addEventListener("abort", () => reject(new Error("Upload dibatalkan")));

    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.send(file);
  });
}
