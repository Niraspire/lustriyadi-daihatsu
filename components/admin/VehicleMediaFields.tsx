"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CloseIcon,
  PlayIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/icons";
import { MAX_VEHICLE_IMAGES, MAX_VEHICLE_VIDEOS, type VehicleVideoItem } from "@/lib/types";
import { uploadMediaFile, validateMediaFileClient } from "@/lib/upload-client";

interface PendingMediaItem {
  id: string;
  file: File;
  previewUrl: string;
  kind: "image" | "video";
  title: string;
  progress: number;
  status: "ready" | "uploading" | "error";
  error?: string;
}

interface VehicleMediaFieldsProps {
  galleryImages: string[];
  onChangeGalleryImages: (urls: string[]) => void;
  videos: VehicleVideoItem[];
  onChangeVideos: (videos: VehicleVideoItem[]) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

export function VehicleMediaFields({
  galleryImages,
  onChangeGalleryImages,
  videos,
  onChangeVideos,
  onUploadingChange,
}: VehicleMediaFieldsProps) {
  const [pendingImages, setPendingImages] = useState<PendingMediaItem[]>([]);
  const [pendingVideos, setPendingVideos] = useState<PendingMediaItem[]>([]);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideos, setUploadingVideos] = useState(false);

  const previewUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    onUploadingChange?.(uploadingImages || uploadingVideos);
  }, [uploadingImages, uploadingVideos, onUploadingChange]);

  // Bersihkan seluruh object URL lokal saat komponen di-unmount.
  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  function showNotice(ok: boolean, text: string) {
    setNotice({ ok, text });
  }

  function revokePreview(url: string) {
    URL.revokeObjectURL(url);
    previewUrlsRef.current.delete(url);
  }

  function handleSelectImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const remaining = MAX_VEHICLE_IMAGES - (galleryImages.length + pendingImages.length);
    if (remaining <= 0) {
      showNotice(false, `Maksimal ${MAX_VEHICLE_IMAGES} gambar per kendaraan.`);
      return;
    }

    const accepted: PendingMediaItem[] = [];
    const errors: string[] = [];

    for (const file of files.slice(0, remaining)) {
      const err = validateMediaFileClient(file, "image");
      if (err) {
        errors.push(`${file.name}: ${err}`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl,
        kind: "image",
        title: "",
        progress: 0,
        status: "ready",
      });
    }

    if (accepted.length > 0) {
      setPendingImages((prev) => [...prev, ...accepted]);
    }
    if (errors.length > 0) {
      showNotice(false, errors[0]);
    } else if (files.length > remaining) {
      showNotice(false, `Hanya ${remaining} gambar ditambahkan (batas maks. ${MAX_VEHICLE_IMAGES}).`);
    } else {
      showNotice(
        true,
        `${accepted.length} gambar siap diunggah. Periksa pratinjau lalu tekan "Unggah Gambar".`
      );
    }
  }

  function handleSelectVideos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const remaining = MAX_VEHICLE_VIDEOS - (videos.length + pendingVideos.length);
    if (remaining <= 0) {
      showNotice(false, `Maksimal ${MAX_VEHICLE_VIDEOS} video per kendaraan.`);
      return;
    }

    const accepted: PendingMediaItem[] = [];
    const errors: string[] = [];

    for (const file of files.slice(0, remaining)) {
      const err = validateMediaFileClient(file, "video");
      if (err) {
        errors.push(`${file.name}: ${err}`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl,
        kind: "video",
        title: file.name.replace(/\.[^.]+$/, "").slice(0, 120),
        progress: 0,
        status: "ready",
      });
    }

    if (accepted.length > 0) {
      setPendingVideos((prev) => [...prev, ...accepted]);
    }
    if (errors.length > 0) {
      showNotice(false, errors[0]);
    } else if (files.length > remaining) {
      showNotice(false, `Hanya ${remaining} video ditambahkan (batas maks. ${MAX_VEHICLE_VIDEOS}).`);
    } else {
      showNotice(
        true,
        `${accepted.length} video siap diunggah. Periksa pratinjau lalu tekan "Unggah Video".`
      );
    }
  }

  async function uploadPendingImages() {
    if (pendingImages.length === 0 || uploadingImages) return;
    setUploadingImages(true);
    const uploadedUrls: string[] = [];
    let failedCount = 0;

    for (const item of pendingImages) {
      setPendingImages((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, status: "uploading", error: undefined } : p))
      );
      try {
        const res = await uploadMediaFile({
          file: item.file,
          folder: "vehicles",
          kind: "image",
          onProgress: (pct) => {
            setPendingImages((prev) =>
              prev.map((p) => (p.id === item.id ? { ...p, progress: pct } : p))
            );
          },
        });
        uploadedUrls.push(res.url);
        revokePreview(item.previewUrl);
        setPendingImages((prev) => prev.filter((p) => p.id !== item.id));
      } catch (err) {
        failedCount += 1;
        const msg = err instanceof Error ? err.message : "Gagal mengunggah gambar.";
        setPendingImages((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, status: "error", error: msg, progress: 0 } : p
          )
        );
      }
    }

    if (uploadedUrls.length > 0) {
      const next = Array.from(new Set([...galleryImages, ...uploadedUrls])).slice(
        0,
        MAX_VEHICLE_IMAGES
      );
      onChangeGalleryImages(next);
    }

    setUploadingImages(false);
    if (failedCount === 0 && uploadedUrls.length > 0) {
      showNotice(true, `${uploadedUrls.length} gambar berhasil diunggah.`);
    } else if (uploadedUrls.length > 0) {
      showNotice(
        false,
        `${uploadedUrls.length} gambar berhasil diunggah, ${failedCount} gambar gagal.`
      );
    } else if (failedCount > 0) {
      showNotice(false, "Gagal mengunggah gambar. Periksa format, ukuran, dan koneksi Anda.");
    }
  }

  async function uploadPendingVideos() {
    if (pendingVideos.length === 0 || uploadingVideos) return;
    setUploadingVideos(true);
    const uploadedItems: VehicleVideoItem[] = [];
    let failedCount = 0;

    for (const item of pendingVideos) {
      setPendingVideos((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, status: "uploading", error: undefined } : p))
      );
      try {
        const res = await uploadMediaFile({
          file: item.file,
          folder: "vehicles",
          kind: "video",
          onProgress: (pct) => {
            setPendingVideos((prev) =>
              prev.map((p) => (p.id === item.id ? { ...p, progress: pct } : p))
            );
          },
        });
        uploadedItems.push({
          url: res.url,
          title: item.title.trim() || null,
          mimeType: res.mimeType,
        });
        revokePreview(item.previewUrl);
        setPendingVideos((prev) => prev.filter((p) => p.id !== item.id));
      } catch (err) {
        failedCount += 1;
        const msg = err instanceof Error ? err.message : "Gagal mengunggah video.";
        setPendingVideos((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, status: "error", error: msg, progress: 0 } : p
          )
        );
      }
    }

    if (uploadedItems.length > 0) {
      onChangeVideos([...videos, ...uploadedItems].slice(0, MAX_VEHICLE_VIDEOS));
    }

    setUploadingVideos(false);
    if (failedCount === 0 && uploadedItems.length > 0) {
      showNotice(true, `${uploadedItems.length} video berhasil diunggah.`);
    } else if (uploadedItems.length > 0) {
      showNotice(
        false,
        `${uploadedItems.length} video berhasil diunggah, ${failedCount} video gagal.`
      );
    } else if (failedCount > 0) {
      showNotice(false, "Gagal mengunggah video. Periksa format, ukuran, atau konfigurasi Vercel Blob.");
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= galleryImages.length) return;
    const next = [...galleryImages];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeGalleryImages(next);
  }

  function removeImage(index: number) {
    onChangeGalleryImages(galleryImages.filter((_, i) => i !== index));
  }

  function moveVideo(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= videos.length) return;
    const next = [...videos];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeVideos(next);
  }

  function removeVideo(index: number) {
    onChangeVideos(videos.filter((_, i) => i !== index));
  }

  function updateVideoTitle(index: number, title: string) {
    onChangeVideos(videos.map((v, i) => (i === index ? { ...v, title } : v)));
  }

  function removePendingImage(id: string) {
    setPendingImages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) revokePreview(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  function removePendingVideo(id: string) {
    setPendingVideos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) revokePreview(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  return (
    <div className="flex flex-col gap-5 rounded-md border border-light-outline-variant bg-light-surface p-4">
      {notice ? (
        <p
          role="status"
          className={`rounded border px-3 py-2 text-[12px] ${
            notice.ok
              ? "border-light-primary bg-light-surface-container-lowest text-light-on-surface"
              : "border-light-error bg-red-50 text-light-error"
          }`}
        >
          {notice.text}
        </p>
      ) : null}

      {/* === Bagian Multiple Image === */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[13px] font-semibold text-light-on-surface">
              Galeri Gambar Kendaraan ({galleryImages.length}/{MAX_VEHICLE_IMAGES})
            </h3>
            <p className="text-[12px] text-light-on-surface-variant">
              Gambar pertama menjadi foto utama. Format JPEG, PNG, atau WebP (maks. 4 MB/gambar).
            </p>
          </div>
          <label
            htmlFor="vehicle-multi-image-input"
            className={`inline-flex cursor-pointer items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low ${
              uploadingImages ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <UploadIcon className="h-4 w-4" />
            <span>Pilih Gambar</span>
            <input
              id="vehicle-multi-image-input"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleSelectImages}
              disabled={uploadingImages}
              className="sr-only"
            />
          </label>
        </div>

        {/* Antrean Pratinjau Sebelum Unggah */}
        {pendingImages.length > 0 ? (
          <div className="flex flex-col gap-2 rounded border border-dashed border-light-outline bg-light-surface-container-lowest p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Pratinjau sebelum diunggah ({pendingImages.length})
              </span>
              <button
                type="button"
                onClick={uploadPendingImages}
                disabled={uploadingImages}
                className="inline-flex items-center gap-1.5 rounded bg-light-primary px-3 py-1.5 text-[12px] font-semibold text-light-on-primary disabled:opacity-60"
              >
                <UploadIcon className="h-3.5 w-3.5" />
                <span>{uploadingImages ? "Mengunggah..." : "Unggah Gambar"}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {pendingImages.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-low"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePendingImage(item.id)}
                    disabled={item.status === "uploading"}
                    aria-label={`Batalkan ${item.file.name}`}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950/75 text-white hover:bg-light-error"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                  <div className="px-1.5 py-1 text-[10px]">
                    <p className="truncate text-light-on-surface">{item.file.name}</p>
                    {item.status === "uploading" ? (
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container">
                        <div
                          className="h-full bg-light-primary transition-all"
                          style={{ width: `${Math.max(10, item.progress)}%` }}
                        />
                      </div>
                    ) : item.status === "error" ? (
                      <p className="text-light-error">{item.error || "Gagal"}</p>
                    ) : (
                      <p className="text-light-on-surface-variant">Siap diunggah</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Gambar Terunggah */}
        {galleryImages.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {galleryImages.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="flex items-center gap-3 rounded border border-light-outline-variant bg-light-surface-container-lowest p-2"
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-light-surface-container-low">
                  <img
                    src={url}
                    alt={`Foto kendaraan ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {idx === 0 ? (
                    <span className="absolute bottom-0 inset-x-0 bg-zinc-950/80 text-center text-[10px] font-semibold text-white">
                      Utama
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-1 min-w-0">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Foto #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, -1)}
                      aria-label={`Geser naik foto ${idx + 1}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface disabled:opacity-40"
                    >
                      <ArrowUpIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === galleryImages.length - 1}
                      onClick={() => moveImage(idx, 1)}
                      aria-label={`Geser turun foto ${idx + 1}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface disabled:opacity-40"
                    >
                      <ArrowDownIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label={`Hapus foto ${idx + 1}`}
                      className="ml-auto inline-flex h-7 items-center gap-1 rounded border border-light-outline-variant px-2 text-[11px] font-semibold text-light-error hover:bg-red-50"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* === Bagian Video Kendaraan === */}
      <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[13px] font-semibold text-light-on-surface">
              Video Kendaraan ({videos.length}/{MAX_VEHICLE_VIDEOS})
            </h3>
            <p className="text-[12px] text-light-on-surface-variant">
              Format MP4, WebM, atau MOV (maks. 50 MB/video melalui Vercel Blob).
            </p>
          </div>
          <label
            htmlFor="vehicle-multi-video-input"
            className={`inline-flex cursor-pointer items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low ${
              uploadingVideos ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <PlayIcon className="h-4 w-4" />
            <span>Pilih Video</span>
            <input
              id="vehicle-multi-video-input"
              type="file"
              multiple
              accept="video/mp4,video/webm,video/quicktime"
              onChange={handleSelectVideos}
              disabled={uploadingVideos}
              className="sr-only"
            />
          </label>
        </div>

        {/* Antrean Pratinjau Video Sebelum Unggah */}
        {pendingVideos.length > 0 ? (
          <div className="flex flex-col gap-2 rounded border border-dashed border-light-outline bg-light-surface-container-lowest p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Pratinjau video sebelum diunggah ({pendingVideos.length})
              </span>
              <button
                type="button"
                onClick={uploadPendingVideos}
                disabled={uploadingVideos}
                className="inline-flex items-center gap-1.5 rounded bg-light-primary px-3 py-1.5 text-[12px] font-semibold text-light-on-primary disabled:opacity-60"
              >
                <UploadIcon className="h-3.5 w-3.5" />
                <span>{uploadingVideos ? "Mengunggah..." : "Unggah Video"}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pendingVideos.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded border border-light-outline-variant bg-light-surface-container-low p-2"
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded bg-black">
                    <video
                      src={item.previewUrl}
                      controls
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => removePendingVideo(item.id)}
                      disabled={item.status === "uploading"}
                      aria-label={`Batalkan video ${item.file.name}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950/75 text-white hover:bg-light-error"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={120}
                    value={item.title}
                    onChange={(e) =>
                      setPendingVideos((prev) =>
                        prev.map((p) => (p.id === item.id ? { ...p, title: e.target.value } : p))
                      )
                    }
                    placeholder="Judul video (opsional)"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[12px]"
                  />
                  {item.status === "uploading" ? (
                    <div className="flex flex-col gap-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container">
                        <div
                          className="h-full bg-light-primary transition-all"
                          style={{ width: `${Math.max(5, item.progress)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-light-on-surface-variant">
                        Mengunggah {item.progress}%
                      </span>
                    </div>
                  ) : item.status === "error" ? (
                    <p className="text-[11px] text-light-error">{item.error || "Gagal mengunggah."}</p>
                  ) : (
                    <span className="text-[11px] text-light-on-surface-variant">
                      {(item.file.size / (1024 * 1024)).toFixed(1)} MB • Siap diunggah
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Video Terunggah */}
        {videos.length > 0 ? (
          <div className="flex flex-col gap-2">
            {videos.map((v, idx) => (
              <div
                key={`${v.url}-${idx}`}
                className="flex flex-col gap-3 rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 sm:flex-row sm:items-center"
              >
                <video
                  src={v.url}
                  controls
                  preload="metadata"
                  className="h-24 w-full shrink-0 rounded bg-black object-contain sm:w-40"
                />
                <div className="flex flex-1 flex-col gap-2 min-w-0">
                  <input
                    type="text"
                    maxLength={120}
                    value={v.title ?? ""}
                    onChange={(e) => updateVideoTitle(idx, e.target.value)}
                    placeholder={`Judul video #${idx + 1} (opsional)`}
                    aria-label={`Judul video ${idx + 1}`}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 text-[13px]"
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-light-on-surface-variant">
                      Video #{idx + 1}
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveVideo(idx, -1)}
                      aria-label={`Geser naik video ${idx + 1}`}
                      className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-low disabled:opacity-40"
                    >
                      <ArrowUpIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === videos.length - 1}
                      onClick={() => moveVideo(idx, 1)}
                      aria-label={`Geser turun video ${idx + 1}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-low disabled:opacity-40"
                    >
                      <ArrowDownIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeVideo(idx)}
                      aria-label={`Hapus video ${idx + 1}`}
                      className="inline-flex h-7 items-center gap-1 rounded border border-light-outline-variant px-2 text-[11px] font-semibold text-light-error hover:bg-red-50"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
