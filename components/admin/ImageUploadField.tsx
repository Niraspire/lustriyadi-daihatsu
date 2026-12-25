"use client";

import { useState } from "react";
import { CloseIcon, UploadIcon } from "@/components/icons";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  folder: "vehicles" | "promotions" | "gallery" | "hero" | "settings";
  value: string | null;
  onChange: (url: string | null) => void;
  previewClassName?: string;
}

export function ImageUploadField({
  id,
  label,
  folder,
  value,
  onChange,
  previewClassName = "h-36 w-full",
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format yang didukung hanya JPEG, PNG, atau WebP.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 4 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Gagal mengunggah gambar.");
      } else {
        onChange(data.url);
      }
    } catch {
      setError("Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[12px] font-semibold text-light-on-surface">{label}</span>

      {value ? (
        <div className="relative rounded border border-light-outline-variant overflow-hidden bg-light-surface-container-low">
          <img
            src={value}
            alt={label}
            className={`${previewClassName} object-cover`}
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Hapus ${label}`}
            className="absolute top-2 right-2 w-7 h-7 rounded bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:text-light-error"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={id}
          className={`inline-flex items-center gap-2 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 ${
            uploading ? "opacity-60 pointer-events-none" : "cursor-pointer"
          }`}
        >
          <UploadIcon className="w-4 h-4" />
          <span>{uploading ? "Mengunggah..." : value ? "Ganti gambar" : "Unggah gambar"}</span>
          <input
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
        <span className="text-[12px] text-light-on-surface-variant">
          JPEG, PNG, WebP (maks. 4 MB)
        </span>
      </div>

      {error ? (
        <p role="alert" className="text-[12px] text-light-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
