"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addHeroSlideAction,
  deleteHeroSlideAction,
  updateHeroSlidesOrderAction,
} from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CloseIcon,
  GripIcon,
  LinkIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/icons";
import type { HeroSlideItem } from "@/lib/types";
import { isDirectMediaUrl, isValidHttpsUrl } from "@/lib/validation";

function HeroMediaThumbnail({
  slide,
  index,
}: {
  slide: HeroSlideItem;
  index: number;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`Pratinjau slide ${index + 1} tidak tersedia`}
        className="flex h-16 w-28 shrink-0 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-low px-2 text-center text-[10px] text-light-on-surface-variant"
      >
        Pratinjau tidak tersedia
      </div>
    );
  }

  return slide.mediaType === "video" ? (
    <video
      src={slide.mediaUrl}
      muted
      preload="metadata"
      onError={() => setFailed(true)}
      className="h-16 w-28 shrink-0 rounded border border-light-outline-variant bg-light-surface-container-low object-cover"
    />
  ) : (
    <img
      src={slide.mediaUrl}
      alt={slide.altText ?? slide.caption ?? `Slide ${index + 1}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-16 w-28 shrink-0 rounded border border-light-outline-variant bg-light-surface-container-low object-cover"
    />
  );
}

export function HeroManager({ initialSlides }: { initialSlides: HeroSlideItem[] }) {
  const router = useRouter();
  const [slides, setSlides] = useState<HeroSlideItem[]>(initialSlides);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [method, setMethod] = useState<"file" | "link">("file");
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkType, setLinkType] = useState<"image" | "video">("image");
  const [linkPreviewStatus, setLinkPreviewStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [caption, setCaption] = useState("");
  const [altText, setAltText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<HeroSlideItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function moveSlide(from: number, to: number) {
    if (to < 0 || to >= slides.length || from === to) return;
    setSlides((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  function handleSaveOrder() {
    startTransition(async () => {
      const res = await updateHeroSlidesOrderAction(
        slides.map((s, idx) => ({
          id: s.id,
          caption: s.caption,
          altText: s.altText,
          isPublished: s.isPublished,
          sortOrder: idx,
        }))
      );
      showFeedback(res.ok, res.message);
      if (res.ok) router.refresh();
    });
  }

  function handleAddSlide() {
    const mediaUrl = method === "file" ? uploadedUrl ?? "" : linkUrl.trim();
    const mediaType = method === "file" ? "image" : linkType;
    if (!mediaUrl) {
      showFeedback(false, method === "file" ? "Unggah gambar terlebih dahulu." : "Masukkan URL HTTPS yang valid.");
      return;
    }
    if (
      method === "link" &&
      (!isValidHttpsUrl(mediaUrl) ||
        !isDirectMediaUrl(mediaUrl, linkType) ||
        linkPreviewStatus !== "ready")
    ) {
      showFeedback(
        false,
        "URL harus berupa direct public media URL yang berhasil dimuat pada pratinjau."
      );
      return;
    }

    startTransition(async () => {
      const res = await addHeroSlideAction({
        mediaType,
        mediaUrl,
        caption,
        altText,
        isPublished: true,
      });
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setModalOpen(false);
        setUploadedUrl(null);
        setLinkUrl("");
        setCaption("");
        setAltText("");
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteHeroSlideAction(deleteTarget.id);
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setSlides((prev) => prev.filter((s) => s.id !== deleteTarget.id));
        router.refresh();
      }
      setDeleteTarget(null);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
            Urutan & media slide show
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Geser kartu atau gunakan tombol panah untuk mengatur urutan, lalu klik Simpan urutan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Tambah slide</span>
          </button>
          <button
            type="button"
            disabled={pending || slides.length === 0}
            onClick={handleSaveOrder}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-50"
          >
            <span>{pending ? "Menyimpan..." : "Simpan urutan"}</span>
          </button>
        </div>
      </div>

      {feedback ? (
        <p
          role="status"
          className={`p-3 rounded text-[13px] border ${
            feedback.ok
              ? "bg-light-surface-container-low border-light-primary text-light-on-surface"
              : "bg-red-50 border-light-error text-light-error"
          }`}
        >
          {feedback.text}
        </p>
      ) : null}

      {slides.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center text-[14px] text-light-on-surface-variant">
          Belum ada slide hero. Website publik akan menggunakan gambar hero dari menu Pengaturan Website.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {slides.map((slide, idx) => (
            <article
              key={slide.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragEnd={() => setDragIndex(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== idx) {
                  moveSlide(dragIndex, idx);
                }
                setDragIndex(null);
              }}
              className={`bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-light-primary transition-colors duration-150 ${
                dragIndex === idx ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <GripIcon className="w-5 h-5 text-light-outline shrink-0 cursor-grab" />
                <HeroMediaThumbnail slide={slide} index={idx} />
                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant text-[11px] font-semibold">
                      Slide #{idx + 1} • {slide.mediaType === "video" ? "Video" : "Gambar"}
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[12px] text-light-on-surface-variant cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slide.isPublished}
                        onChange={(e) =>
                          setSlides((prev) =>
                            prev.map((item) =>
                              item.id === slide.id
                                ? { ...item, isPublished: e.target.checked }
                                : item
                            )
                          )
                        }
                      />
                      <span>Tampilkan</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    aria-label={`Keterangan slide ${idx + 1}`}
                    value={slide.caption ?? ""}
                    placeholder="Keterangan slide (opsional)"
                    maxLength={180}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((item) =>
                          item.id === slide.id ? { ...item, caption: e.target.value } : item
                        )
                      )
                    }
                    className="w-full px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  aria-label="Naikkan urutan"
                  disabled={idx === 0}
                  onClick={() => moveSlide(idx, idx - 1)}
                  className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center disabled:opacity-40"
                >
                  <ArrowUpIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Turunkan urutan"
                  disabled={idx === slides.length - 1}
                  onClick={() => moveSlide(idx, idx + 1)}
                  className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center disabled:opacity-40"
                >
                  <ArrowDownIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Hapus slide"
                  onClick={() => setDeleteTarget(slide)}
                  className="w-8 h-8 rounded border border-light-outline-variant text-light-error flex items-center justify-center hover:bg-light-surface-container-low"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-upload-title"
          className="fixed inset-0 z-50 bg-dark-surface/65 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2 id="hero-upload-title" className="font-headline text-[18px] font-semibold text-light-on-surface">
                Tambah media slide hero
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <CloseIcon />
              </button>
            </div>

            <div role="tablist" className="grid grid-cols-2 gap-2 p-1 rounded bg-light-surface-container-low border border-light-outline-variant">
              <button
                type="button"
                role="tab"
                aria-selected={method === "file"}
                onClick={() => setMethod("file")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded text-[13px] font-semibold ${
                  method === "file"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant"
                }`}
              >
                <UploadIcon className="w-4 h-4" />
                <span>Upload file</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={method === "link"}
                onClick={() => setMethod("link")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded text-[13px] font-semibold ${
                  method === "link"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant"
                }`}
              >
                <LinkIcon className="w-4 h-4" />
                <span>Upload link</span>
              </button>
            </div>

            {method === "file" ? (
              <ImageUploadField
                id="hero-slide-upload"
                label="Gambar slide (diunggah ke Vercel Blob)"
                folder="hero"
                value={uploadedUrl}
                onChange={setUploadedUrl}
              />
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="hero-link-type" className="text-[12px] font-semibold text-light-on-surface">
                    Jenis media
                  </label>
                  <select
                    id="hero-link-type"
                    value={linkType}
                    onChange={(e) => {
                      const nextType = e.target.value === "video" ? "video" : "image";
                      setLinkType(nextType);
                      setLinkPreviewStatus(
                        isValidHttpsUrl(linkUrl.trim()) &&
                          isDirectMediaUrl(linkUrl.trim(), nextType)
                          ? "loading"
                          : "idle"
                      );
                    }}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                  >
                    <option value="image">Gambar (HTTPS)</option>
                    <option value="video">Video MP4/WebM eksternal (tanpa autoplay)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="hero-link-url" className="text-[12px] font-semibold text-light-on-surface">
                    URL media (wajib https://)
                  </label>
                  <input
                    id="hero-link-url"
                    type="url"
                    placeholder="https://..."
                    value={linkUrl}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      setLinkUrl(nextUrl);
                      setLinkPreviewStatus(
                        isValidHttpsUrl(nextUrl.trim()) &&
                          isDirectMediaUrl(nextUrl.trim(), linkType)
                          ? "loading"
                          : "idle"
                      );
                    }}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                  />
                </div>
                <p className="text-[11px] text-light-on-surface-variant">
                  Gunakan URL HTTPS publik langsung ke file media, bukan halaman berbagi atau preview.
                </p>
                {isValidHttpsUrl(linkUrl.trim()) &&
                isDirectMediaUrl(linkUrl.trim(), linkType) ? (
                  <div className="overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-low">
                    {linkType === "image" ? (
                      <img
                        key={linkUrl}
                        src={linkUrl}
                        alt={altText || caption || "Pratinjau slide hero"}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onLoad={() => setLinkPreviewStatus("ready")}
                        onError={() => setLinkPreviewStatus("error")}
                        className="max-h-56 w-full object-contain"
                      />
                    ) : (
                      <video
                        key={linkUrl}
                        src={linkUrl}
                        controls
                        playsInline
                        preload="metadata"
                        onLoadedMetadata={() => setLinkPreviewStatus("ready")}
                        onError={() => setLinkPreviewStatus("error")}
                        className="max-h-56 w-full"
                      >
                        Browser Anda tidak mendukung pemutaran video.
                      </video>
                    )}
                    {linkPreviewStatus === "loading" ? (
                      <p role="status" className="px-3 py-2 text-[12px] text-light-on-surface-variant">
                        Memuat pratinjau...
                      </p>
                    ) : null}
                    {linkPreviewStatus === "error" ? (
                      <p role="alert" className="px-3 py-2 text-[12px] text-light-error">
                        Media tidak dapat dimuat. Pastikan URL dapat diakses publik dan mengarah langsung ke file.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="hero-caption" className="text-[12px] font-semibold text-light-on-surface">
                  Keterangan (opsional)
                </label>
                <input
                  id="hero-caption"
                  type="text"
                  maxLength={180}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="hero-alt" className="text-[12px] font-semibold text-light-on-surface">
                  Alt text (opsional)
                </label>
                <input
                  id="hero-alt"
                  type="text"
                  maxLength={250}
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[14px] font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={
                  pending ||
                  (method === "link" &&
                    (!isValidHttpsUrl(linkUrl.trim()) ||
                      !isDirectMediaUrl(linkUrl.trim(), linkType) ||
                      linkPreviewStatus !== "ready"))
                }
                onClick={handleAddSlide}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold disabled:opacity-60"
              >
                {pending ? "Menambahkan..." : "Tambahkan slide"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus slide hero?"
        description="Slide akan dihapus dari tampilan hero publik."
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
