"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteGalleryItemAction,
  saveGalleryItemsAction,
  saveGalleryItemAction,
} from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { CloseIcon, EditIcon, PlusIcon, TrashIcon, UploadIcon } from "@/components/icons";
import { uploadMediaFile, validateMediaFileClient } from "@/lib/upload-client";
import type { GalleryItem } from "@/lib/types";

interface GalleryFormState {
  id: string | null;
  title: string;
  imageUrl: string | null;
  uploadedImages: string[];
  altText: string;
  sortOrder: string;
  isPublished: boolean;
}

const EMPTY_FORM: GalleryFormState = {
  id: null,
  title: "",
  imageUrl: null,
  uploadedImages: [],
  altText: "",
  sortOrder: "0",
  isPublished: false,
};

export function GalleryManager({ items }: { items: GalleryItem[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<GalleryFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [modalFeedback, setModalFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, sortOrder: String(items.length) });
    setUploadMessage(null);
    setModalFeedback(null);
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setForm({
      id: item.id,
      title: item.title ?? "",
      imageUrl: item.imageUrl,
      uploadedImages: [],
      altText: item.altText ?? "",
      sortOrder: String(item.sortOrder),
      isPublished: item.isPublished,
    });
    setUploadMessage(null);
    setModalFeedback(null);
    setModalOpen(true);
  }

  async function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.currentTarget.files ?? []);
    e.currentTarget.value = "";
    if (!files.length) return;

    const invalidFile = files
      .map((file) => ({ file, error: validateMediaFileClient(file, "image") }))
      .find((item) => item.error);
    if (invalidFile?.error) {
      setUploadMessage(`${invalidFile.file.name}: ${invalidFile.error}`);
      return;
    }

    setUploadMessage(null);
    setUploading(true);
    let uploadedCount = 0;
    try {
      for (const file of files) {
        const result = await uploadMediaFile({ file, folder: "gallery", kind: "image" });
        setForm((current) => ({
          ...current,
          uploadedImages: [...current.uploadedImages, result.url],
        }));
        uploadedCount += 1;
      }
      setUploadMessage(`${uploadedCount} gambar siap disimpan.`);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Gagal mengunggah gambar.";
      setUploadMessage(
        `${uploadedCount} gambar berhasil diunggah; ${files[uploadedCount]?.name ?? "unggahan berikutnya"} gagal: ${reason}`
      );
    } finally {
      setUploading(false);
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (uploading) {
      showFeedback(false, "Tunggu hingga proses unggah selesai.");
      return;
    }
    if (form.id && !form.imageUrl) {
      showFeedback(false, "Unggah gambar terlebih dahulu.");
      return;
    }
    if (!form.id && form.uploadedImages.length === 0) {
      showFeedback(false, "Pilih dan unggah setidaknya satu gambar.");
      return;
    }
    startTransition(async () => {
      const res = form.id
        ? await saveGalleryItemAction({
            id: form.id,
            title: form.title,
            imageUrl: form.imageUrl!,
            altText: form.altText,
            sortOrder: form.sortOrder,
            isPublished: form.isPublished,
          })
        : await saveGalleryItemsAction({
            images: form.uploadedImages,
            title: form.title,
            altText: form.altText,
            sortOrder: form.sortOrder,
            isPublished: form.isPublished,
          });
      showFeedback(res.ok, res.message);
      setModalFeedback(res.ok ? null : res.message);
      if (res.ok) {
        setModalOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteGalleryItemAction(deleteTarget.id);
      showFeedback(res.ok, res.message);
      setDeleteTarget(null);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
            Galeri dokumentasi ({items.length})
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Unggah foto serah terima atau dokumentasi unit. Hanya foto berstatus Published yang tampil ke publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold self-start sm:self-auto"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Tambah foto</span>
        </button>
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

      {items.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center text-[14px] text-light-on-surface-variant">
          Belum ada foto galeri.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
            >
              <div>
                <img
                  src={item.imageUrl}
                  alt={item.altText ?? item.title ?? "Galeri"}
                  className="w-full h-44 object-cover bg-light-surface-container-low"
                />
                <div className="p-4 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-light-on-surface truncate">
                      {item.title || "Tanpa judul"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        item.isPublished
                          ? "bg-light-primary text-light-on-primary"
                          : "bg-light-surface-container text-light-on-surface-variant"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <span className="text-[12px] text-light-on-surface-variant truncate">
                    Alt: {item.altText || "—"} • Urutan: {item.sortOrder}
                  </span>
                </div>
              </div>
              <div className="p-3 border-t border-light-outline-variant flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-semibold text-light-error"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  <span>Hapus</span>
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
          aria-labelledby="gallery-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-4"
          onClick={() => {
            if (!uploading && !pending) setModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2 id="gallery-modal-title" className="font-headline text-[18px] font-semibold">
                {form.id ? "Edit foto galeri" : "Tambah foto galeri"}
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                disabled={uploading || pending}
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <CloseIcon />
              </button>
            </div>

            {form.id ? (
              <ImageUploadField
                id="gallery-photo-upload"
                label="Foto galeri *"
                folder="gallery"
                value={form.imageUrl}
                onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
              />
            ) : (
              <div className="flex flex-col gap-2">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Foto galeri *
                </span>
                <label
                  htmlFor="gallery-photo-upload"
                  className={`inline-flex w-fit cursor-pointer items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[13px] font-semibold text-light-on-surface ${
                    uploading ? "pointer-events-none opacity-60" : "hover:bg-light-surface-container"
                  }`}
                >
                  <UploadIcon className="h-4 w-4" />
                  <span>{uploading ? "Mengunggah..." : "Pilih beberapa gambar"}</span>
                  <input
                    id="gallery-photo-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handleFilesSelected}
                    className="sr-only"
                  />
                </label>
                <span className="text-[12px] text-light-on-surface-variant">
                  JPEG, PNG, WebP (maks. 4 MB per gambar)
                </span>
                {form.uploadedImages.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {form.uploadedImages.map((url, index) => (
                      <img
                        key={url}
                        src={url}
                        alt={`Pratinjau gambar galeri ${index + 1}`}
                        className="aspect-square w-full rounded border border-light-outline-variant object-cover"
                      />
                    ))}
                  </div>
                ) : null}
                {uploadMessage ? (
                  <p role="status" className="text-[12px] text-light-on-surface-variant">
                    {uploadMessage}
                  </p>
                ) : null}
              </div>
            )}
            {modalFeedback ? (
              <p role="alert" className="text-[13px] text-light-error">
                {modalFeedback}
              </p>
            ) : null}

            <div className="flex flex-col gap-1">
              <label htmlFor="gal-title" className="text-[12px] font-semibold">
                Judul / keterangan singkat
              </label>
              <input
                id="gal-title"
                type="text"
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="gal-alt" className="text-[12px] font-semibold">
                Alt text (aksesibilitas & SEO)
              </label>
              <input
                id="gal-alt"
                type="text"
                maxLength={250}
                value={form.altText}
                onChange={(e) => setForm((f) => ({ ...f, altText: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="gal-sort" className="text-[12px] font-semibold">
                  Urutan tampil
                </label>
                <input
                  id="gal-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="gal-status" className="text-[12px] font-semibold">
                  Status
                </label>
                <select
                  id="gal-status"
                  value={form.isPublished ? "published" : "draft"}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isPublished: e.target.value === "published" }))
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={uploading || pending}
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[14px] font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending || uploading}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold disabled:opacity-60"
              >
                {uploading ? "Mengunggah..." : pending ? "Menyimpan..." : "Simpan foto"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus foto galeri?"
        description="Foto akan dihapus dari galeri publik dan file di Vercel Blob akan dibersihkan."
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
