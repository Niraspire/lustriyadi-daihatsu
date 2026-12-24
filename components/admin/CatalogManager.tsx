"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteVehicleAction, saveVehicleAction } from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  CarIcon,
  CloseIcon,
  EditIcon,
  GridIcon,
  ListIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { MAX_VEHICLES, type VehicleItem } from "@/lib/types";

const CATEGORIES = [
  "Compact SUV",
  "7-Seater SUV",
  "MPV Keluarga",
  "LCGC 7-Seater",
  "City Hatchback",
  "Niaga / Pick Up",
];

interface VehicleFormState {
  id: string | null;
  name: string;
  category: string;
  variant: string;
  description: string;
  priceLabel: string;
  imageUrl: string | null;
  soldCount: string;
  sortOrder: string;
  isPublished: boolean;
}

const EMPTY_FORM: VehicleFormState = {
  id: null,
  name: "",
  category: "Compact SUV",
  variant: "",
  description: "",
  priceLabel: "",
  imageUrl: null,
  soldCount: "0",
  sortOrder: "0",
  isPublished: false,
};

export function CatalogManager({ vehicles }: { vehicles: VehicleItem[] }) {
  const router = useRouter();
  const [view, setView] = useState<"list" | "grid">("list");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<VehicleFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<VehicleItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const atLimit = vehicles.length >= MAX_VEHICLES;

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, sortOrder: String(vehicles.length) });
    setModalOpen(true);
  }

  function openEdit(v: VehicleItem) {
    setForm({
      id: v.id,
      name: v.name,
      category: v.category ?? "",
      variant: v.variant ?? "",
      description: v.description ?? "",
      priceLabel: v.priceLabel ?? "",
      imageUrl: v.imageUrl,
      soldCount: String(v.soldCount),
      sortOrder: String(v.sortOrder),
      isPublished: v.isPublished,
    });
    setModalOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveVehicleAction({
        id: form.id,
        name: form.name,
        category: form.category,
        variant: form.variant,
        description: form.description,
        priceLabel: form.priceLabel,
        imageUrl: form.imageUrl,
        soldCount: form.soldCount,
        sortOrder: form.sortOrder,
        isPublished: form.isPublished,
      });
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setModalOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteVehicleAction(deleteTarget.id);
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
            Daftar kendaraan ({vehicles.length} / {MAX_VEHICLES})
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Kelola maksimal 5 model kendaraan yang tampil di katalog publik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Pilih tampilan katalog"
            className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-low p-1"
          >
            <button
              type="button"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-semibold ${
                view === "list"
                  ? "bg-light-surface-container-lowest text-light-on-surface"
                  : "text-light-on-surface-variant"
              }`}
            >
              <ListIcon className="w-4 h-4" />
              <span>List</span>
            </button>
            <button
              type="button"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-semibold ${
                view === "grid"
                  ? "bg-light-surface-container-lowest text-light-on-surface"
                  : "text-light-on-surface-variant"
              }`}
            >
              <GridIcon className="w-4 h-4" />
              <span>Ikon</span>
            </button>
          </div>

          <button
            type="button"
            disabled={atLimit}
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-50 transition-colors duration-150"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Tambah kendaraan</span>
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

      {vehicles.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
          <CarIcon className="w-6 h-6 text-light-outline" />
          <p className="text-[14px] text-light-on-surface-variant">
            Belum ada kendaraan. Klik Tambah kendaraan untuk mulai mengisi katalog.
          </p>
        </div>
      ) : view === "list" ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
          {vehicles.map((v) => (
            <article
              key={v.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                {v.imageUrl ? (
                  <img
                    src={v.imageUrl}
                    alt={v.name}
                    className="w-24 h-16 object-cover rounded border border-light-outline-variant shrink-0"
                  />
                ) : (
                  <span className="w-24 h-16 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-light-outline shrink-0">
                    <CarIcon />
                  </span>
                )}
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-headline text-[16px] font-semibold text-light-on-surface truncate">
                      {v.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        v.isPublished
                          ? "bg-light-primary text-light-on-primary"
                          : "bg-light-surface-container text-light-on-surface-variant"
                      }`}
                    >
                      {v.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-light-on-surface-variant">
                    <span>{v.category || "-"}</span>
                    <span className="font-mono tabular-nums">{v.priceLabel || "Tanpa harga"}</span>
                    <span className="tabular-nums">Urutan: {v.sortOrder}</span>
                    <span className="tabular-nums">Terjual: {v.soldCount}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-semibold text-light-error hover:bg-light-surface-container-low"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v) => (
            <article
              key={v.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-light-surface-container-low flex items-center justify-center overflow-hidden">
                  {v.imageUrl ? (
                    <img src={v.imageUrl} alt={v.name} className="w-full h-full object-cover" />
                  ) : (
                    <CarIcon className="w-8 h-8 text-light-outline" />
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] text-light-on-surface-variant truncate">
                      {v.category || "-"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        v.isPublished
                          ? "bg-light-primary text-light-on-primary"
                          : "bg-light-surface-container text-light-on-surface-variant"
                      }`}
                    >
                      {v.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                    {v.name}
                  </h3>
                  <span className="font-mono text-[13px] text-light-primary tabular-nums">
                    {v.priceLabel || "Tanpa harga"}
                  </span>
                </div>
              </div>
              <div className="p-4 pt-3 border-t border-light-outline-variant flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(v)}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(v)}
                  className="px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-semibold text-light-error"
                >
                  Hapus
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
          aria-labelledby="vehicle-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2
                id="vehicle-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface"
              >
                {form.id ? "Edit kendaraan" : "Tambah kendaraan baru"}
              </h2>
              <button
                type="button"
                aria-label="Tutup form kendaraan"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="car-name" className="text-[12px] font-semibold text-light-on-surface">
                Nama model kendaraan *
              </label>
              <input
                id="car-name"
                type="text"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="car-category" className="text-[12px] font-semibold text-light-on-surface">
                  Kategori
                </label>
                <select
                  id="car-category"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                >
                  <option value="">-</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="car-price" className="text-[12px] font-semibold text-light-on-surface">
                  Harga OTR (opsional)
                </label>
                <input
                  id="car-price"
                  type="text"
                  maxLength={120}
                  value={form.priceLabel}
                  onChange={(e) => setForm((f) => ({ ...f, priceLabel: e.target.value }))}
                  placeholder="Kosongkan jika belum ada"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="car-variant" className="text-[12px] font-semibold text-light-on-surface">
                Ringkasan varian / mesin (opsional)
              </label>
              <input
                id="car-variant"
                type="text"
                maxLength={150}
                value={form.variant}
                onChange={(e) => setForm((f) => ({ ...f, variant: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="car-desc" className="text-[12px] font-semibold text-light-on-surface">
                Deskripsi singkat
              </label>
              <textarea
                id="car-desc"
                rows={3}
                maxLength={1500}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="car-sort" className="text-[12px] font-semibold text-light-on-surface">
                  Urutan tampil
                </label>
                <input
                  id="car-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="car-sold" className="text-[12px] font-semibold text-light-on-surface">
                  Unit terjual
                </label>
                <input
                  id="car-sold"
                  type="number"
                  min={0}
                  value={form.soldCount}
                  onChange={(e) => setForm((f) => ({ ...f, soldCount: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="car-status" className="text-[12px] font-semibold text-light-on-surface">
                  Status
                </label>
                <select
                  id="car-status"
                  value={form.isPublished ? "published" : "draft"}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isPublished: e.target.value === "published" }))
                  }
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <ImageUploadField
              id="car-photo-upload"
              label="Foto kendaraan"
              folder="vehicles"
              value={form.imageUrl}
              onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold disabled:opacity-60"
              >
                {pending ? "Menyimpan..." : "Simpan kendaraan"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus kendaraan?"
        description={`Unit "${deleteTarget?.name ?? ""}" akan dihapus dari katalog dan file gambar di Vercel Blob akan dibersihkan.`}
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
