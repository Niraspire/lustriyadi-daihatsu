"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteVehicleAction,
  saveVehicleAction,
  toggleVehiclePinAction,
} from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { VehicleMediaFields } from "@/components/admin/VehicleMediaFields";
import {
  CarIcon,
  CloseIcon,
  EditIcon,
  GridIcon,
  ListIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import {
  MAX_PINNED_VEHICLES,
  type VehicleItem,
  type VehicleVideoItem,
} from "@/lib/types";
import {
  formatRupiahWithWords,
  formatIndonesianPriceInput,
  getStartingOtrPrice,
  getVehicleImages,
  parseOptionalPriceIdr,
} from "@/lib/validation";

const CATEGORIES = [
  "Compact SUV",
  "7-Seater SUV",
  "MPV Keluarga",
  "LCGC 7-Seater",
  "City Hatchback",
  "Niaga / Pick Up",
];

interface VariantFormRow {
  name: string;
  priceIdr: string;
  priceLabel: string;
}

interface VehicleFormState {
  id: string | null;
  name: string;
  category: string;
  variant: string;
  description: string;
  priceFromIdr: string;
  priceLabel: string;
  productionYear: string;
  engineCapacity: string;
  engineSpec: string;
  fuelType: string;
  transmission: string;
  seatingCapacity: string;
  dimensions: string;
  availableColors: string;
  exteriorFeatures: string;
  interiorFeatures: string;
  safetyFeatures: string;
  variants: VariantFormRow[];
  galleryImages: string[];
  videos: VehicleVideoItem[];
  sortOrder: string;
  isPublished: boolean;
  isPinned: boolean;
}

const EMPTY_FORM: VehicleFormState = {
  id: null,
  name: "",
  category: "Compact SUV",
  variant: "",
  description: "",
  priceFromIdr: "",
  priceLabel: "",
  productionYear: "2026",
  engineCapacity: "",
  engineSpec: "",
  fuelType: "",
  transmission: "",
  seatingCapacity: "",
  dimensions: "",
  availableColors: "",
  exteriorFeatures: "",
  interiorFeatures: "",
  safetyFeatures: "",
  variants: [],
  galleryImages: [],
  videos: [],
  sortOrder: "0",
  isPublished: false,
  isPinned: false,
};

export function CatalogManager({ vehicles }: { vehicles: VehicleItem[] }) {
  const router = useRouter();
  const [view, setView] = useState<"list" | "grid">("list");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<VehicleFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<VehicleItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mediaUploading, setMediaUploading] = useState(false);
  const [pending, startTransition] = useTransition();

  const pinnedCount = vehicles.filter((v) => v.isPinned).length;
  const filteredVehicles = vehicles.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name.toLowerCase().includes(q) ||
      (v.variant ?? "").toLowerCase().includes(q) ||
      (v.category ?? "").toLowerCase().includes(q)
    );
  });

  const parsedPricePreview = parseOptionalPriceIdr(form.priceFromIdr);

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 4000);
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, sortOrder: String(vehicles.length) });
    setModalOpen(true);
  }

  function openEdit(v: VehicleItem) {
    const existingImages = getVehicleImages(v);
    setForm({
      id: v.id,
      name: v.name,
      category: v.category ?? "",
      variant: v.variant ?? "",
      description: v.description ?? "",
      priceFromIdr: v.priceFromIdr ? formatIndonesianPriceInput(v.priceFromIdr) : "",
      priceLabel: v.priceLabel ?? "",
      productionYear: v.productionYear ? String(v.productionYear) : "",
      engineCapacity: v.engineCapacity ?? "",
      engineSpec: v.engineSpec ?? "",
      fuelType: v.fuelType ?? "",
      transmission: v.transmission ?? "",
      seatingCapacity: v.seatingCapacity ?? "",
      dimensions: v.dimensions ?? "",
      availableColors: v.availableColors ?? "",
      exteriorFeatures: v.exteriorFeatures ?? "",
      interiorFeatures: v.interiorFeatures ?? "",
      safetyFeatures: v.safetyFeatures ?? "",
      variants: Array.isArray(v.variants)
        ? v.variants.map((item) => ({
            name: item.name,
            priceIdr: item.priceIdr ? formatIndonesianPriceInput(item.priceIdr) : "",
            priceLabel: item.priceLabel ?? "",
          }))
        : [],
      galleryImages: existingImages,
      videos: Array.isArray(v.videos) ? v.videos : [],
      sortOrder: String(v.sortOrder),
      isPublished: v.isPublished,
      isPinned: v.isPinned,
    });
    setModalOpen(true);
  }

  function addVariantRow() {
    setForm((f) => ({
      ...f,
      variants: [...f.variants, { name: "", priceIdr: "", priceLabel: "" }],
    }));
  }

  function updateVariantRow(index: number, patch: Partial<VariantFormRow>) {
    setForm((f) => ({
      ...f,
      variants: f.variants.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
    }));
  }

  function removeVariantRow(index: number) {
    setForm((f) => ({
      ...f,
      variants: f.variants.filter((_, idx) => idx !== index),
    }));
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (mediaUploading) return;
    startTransition(async () => {
      const res = await saveVehicleAction({
        id: form.id,
        name: form.name,
        category: form.category,
        variant: form.variant,
        description: form.description,
        priceFromIdr: form.priceFromIdr || null,
        priceLabel: form.priceLabel,
        productionYear: form.productionYear || null,
        engineCapacity: form.engineCapacity,
        engineSpec: form.engineSpec,
        fuelType: form.fuelType,
        transmission: form.transmission,
        seatingCapacity: form.seatingCapacity,
        dimensions: form.dimensions,
        availableColors: form.availableColors,
        exteriorFeatures: form.exteriorFeatures,
        interiorFeatures: form.interiorFeatures,
        safetyFeatures: form.safetyFeatures,
        variants: form.variants
          .filter((row) => row.name.trim().length > 0 || row.priceIdr.trim().length > 0)
          .map((row) => ({
            name: row.name,
            priceIdr: parseOptionalPriceIdr(row.priceIdr).value,
            priceLabel: row.priceLabel || null,
          })),
        imageUrl: form.galleryImages[0] ?? null,
        galleryImages: form.galleryImages,
        videos: form.videos,
        sortOrder: form.sortOrder,
        isPublished: form.isPublished,
        isPinned: form.isPinned,
      });
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setModalOpen(false);
        router.refresh();
      }
    });
  }

  function handleTogglePin(v: VehicleItem) {
    startTransition(async () => {
      const res = await toggleVehiclePinAction(v.id, !v.isPinned);
      showFeedback(res.ok, res.message);
      if (res.ok) router.refresh();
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
            Daftar kendaraan ({vehicles.length})
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Top 5 beranda (pin): {pinnedCount} / {MAX_PINNED_VEHICLES} model. Semua unit yang diterbitkan tampil di /katalog.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari model / varian..."
            aria-label="Cari kendaraan"
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] w-48 sm:w-56"
          />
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
              <span>Daftar</span>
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
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-150"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Tambah Kendaraan</span>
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

      {filteredVehicles.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
          <CarIcon className="w-6 h-6 text-light-outline" />
          <p className="text-[14px] text-light-on-surface-variant">
            {vehicles.length === 0
              ? "Belum ada kendaraan. Klik Tambah Kendaraan untuk mulai mengisi katalog."
              : "Tidak ada kendaraan yang cocok dengan pencarian."}
          </p>
        </div>
      ) : view === "list" ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
          {filteredVehicles.map((v) => {
            const images = getVehicleImages(v);
            const videoCount = Array.isArray(v.videos) ? v.videos.length : 0;
            const otr = getStartingOtrPrice(v);
            return (
              <article
                key={v.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {images[0] ? (
                    <img
                      src={images[0]}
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
                        {v.isPublished ? "Diterbitkan" : "Draf"}
                      </span>
                      {v.isPinned ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-chart-blue-tint text-light-on-surface">
                          Top 5
                        </span>
                      ) : null}
                      {v.productionYear ? (
                        <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant">
                          {v.productionYear}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-light-on-surface-variant">
                      <span>{v.category || "-"}</span>
                      <span className="font-mono tabular-nums">
                        {otr.formatted || "Tanpa harga"}
                      </span>
                      <span className="tabular-nums">{images.length} foto</span>
                      {videoCount > 0 ? (
                        <span className="tabular-nums">{videoCount} video</span>
                      ) : null}
                      <span className="tabular-nums">Urutan: {v.sortOrder}</span>
                      <span className="tabular-nums">Terjual: {v.soldCount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleTogglePin(v)}
                    className={`px-3 py-1.5 rounded border text-[12px] font-semibold transition-colors ${
                      v.isPinned
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                    }`}
                  >
                    {v.isPinned ? "Lepas Pin" : "Pin Top 5"}
                  </button>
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
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVehicles.map((v) => {
            const images = getVehicleImages(v);
            const videoCount = Array.isArray(v.videos) ? v.videos.length : 0;
            const otr = getStartingOtrPrice(v);
            return (
              <article
                key={v.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 bg-light-surface-container-low flex items-center justify-center overflow-hidden">
                    {images[0] ? (
                      <img src={images[0]} alt={v.name} className="w-full h-full object-cover" />
                    ) : (
                      <CarIcon className="w-8 h-8 text-light-outline" />
                    )}
                    <span className="absolute bottom-2 right-2 rounded bg-zinc-950/75 px-2 py-0.5 font-mono text-[10px] text-white">
                      {images.length} foto{videoCount > 0 ? ` • ${videoCount} video` : ""}
                    </span>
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
                        {v.isPublished ? "Diterbitkan" : "Draf"}
                      </span>
                    </div>
                    <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                      {v.name}
                    </h3>
                    <span className="font-mono text-[13px] text-light-primary tabular-nums">
                      {otr.formatted || "Tanpa harga"}
                    </span>
                  </div>
                </div>
                <div className="p-4 pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleTogglePin(v)}
                    className={`px-2.5 py-1.5 rounded border text-[12px] font-semibold ${
                      v.isPinned
                        ? "border-light-primary bg-light-primary text-light-on-primary"
                        : "border-light-outline-variant bg-light-surface-container-low text-light-on-surface"
                    }`}
                  >
                    {v.isPinned ? "Top 5" : "Pin"}
                  </button>
                  <div className="flex items-center gap-2">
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
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vehicle-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-3 sm:p-4"
          onClick={() => {
            if (!mediaUploading) setModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-3xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2
                id="vehicle-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface"
              >
                {form.id ? "Edit Kendaraan" : "Tambah Kendaraan Baru"}
              </h2>
              <button
                type="button"
                disabled={mediaUploading}
                aria-label="Tutup formulir kendaraan"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low disabled:opacity-40"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Bagian 1: Informasi Dasar */}
            <div className="flex flex-col gap-4">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-variant">
                Informasi Dasar &amp; Harga OTR
              </h3>

              <div className="flex flex-col gap-1">
                <label htmlFor="car-name" className="text-[12px] font-semibold text-light-on-surface">
                  Nama Model Kendaraan *
                </label>
                <input
                  id="car-name"
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Contoh: ALL NEW DAIHATSU AYLA"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="car-category" className="text-[12px] font-semibold text-light-on-surface">
                    Tipe / Kategori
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
                  <label htmlFor="car-year" className="text-[12px] font-semibold text-light-on-surface">
                    Tahun Kendaraan
                  </label>
                  <input
                    id="car-year"
                    type="number"
                    min={1990}
                    max={2100}
                    value={form.productionYear}
                    onChange={(e) => setForm((f) => ({ ...f, productionYear: e.target.value }))}
                    placeholder="2026"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-price-idr" className="text-[12px] font-semibold text-light-on-surface">
                    Harga OTR Mulai Dari (Rp)
                  </label>
                  <input
                    id="car-price-idr"
                    type="text"
                    inputMode="numeric"
                    value={form.priceFromIdr}
                    onChange={(e) => setForm((f) => ({
                      ...f,
                      priceFromIdr: formatIndonesianPriceInput(e.target.value),
                    }))}
                    placeholder="Contoh: 164.400.000"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] tabular-nums"
                  />
                  {parsedPricePreview.value ? (
                    <span className="text-[11px] font-mono text-light-primary">
                      Tampilan: Mulai dari {formatRupiahWithWords(parsedPricePreview.value)}
                    </span>
                  ) : parsedPricePreview.error ? (
                    <span className="text-[11px] text-light-error">
                      {parsedPricePreview.error}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="car-price" className="text-[12px] font-semibold text-light-on-surface">
                    Catatan Label Harga (opsional)
                  </label>
                  <input
                    id="car-price"
                    type="text"
                    maxLength={120}
                    value={form.priceLabel}
                    onChange={(e) => setForm((f) => ({ ...f, priceLabel: e.target.value }))}
                    placeholder="Contoh: OTR Jateng & DIY"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-variant" className="text-[12px] font-semibold text-light-on-surface">
                    Ringkasan Varian (pada kartu)
                  </label>
                  <input
                    id="car-variant"
                    type="text"
                    maxLength={150}
                    value={form.variant}
                    onChange={(e) => setForm((f) => ({ ...f, variant: e.target.value }))}
                    placeholder="Contoh: 1.0 M / 1.0 X / 1.2 R"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="car-desc" className="text-[12px] font-semibold text-light-on-surface">
                  Deskripsi Kendaraan
                </label>
                <textarea
                  id="car-desc"
                  rows={3}
                  maxLength={2500}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                />
              </div>
            </div>

            {/* Bagian 2: Varian Kendaraan */}
            <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-variant">
                  Daftar Tipe &amp; Varian Kendaraan
                </h3>
                <button
                  type="button"
                  onClick={addVariantRow}
                  className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1 text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  <span>Tambah Varian</span>
                </button>
              </div>

              {form.variants.length === 0 ? (
                <p className="text-[12px] text-light-on-surface-variant">
                  Belum ada daftar varian. Tambahkan jika ingin menampilkan pilihan varian beserta harga OTR per varian.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {form.variants.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 rounded border border-light-outline-variant bg-light-surface p-2.5 sm:grid-cols-12 sm:items-center"
                    >
                      <input
                        type="text"
                        maxLength={120}
                        value={row.name}
                        onChange={(e) => updateVariantRow(idx, { name: e.target.value })}
                        placeholder="Nama varian (mis. 1.2 R CVT)"
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[13px] sm:col-span-5"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={row.priceIdr}
                        onChange={(e) => updateVariantRow(idx, {
                          priceIdr: formatIndonesianPriceInput(e.target.value),
                        })}
                        placeholder="Contoh: 164.400.000"
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-[13px] sm:col-span-3"
                      />
                      <input
                        type="text"
                        maxLength={80}
                        value={row.priceLabel}
                        onChange={(e) => updateVariantRow(idx, { priceLabel: e.target.value })}
                        placeholder="Keterangan (opsional)"
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[13px] sm:col-span-3"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantRow(idx)}
                        aria-label={`Hapus varian ${idx + 1}`}
                        className="inline-flex h-8 items-center justify-center rounded border border-light-outline-variant text-light-error hover:bg-red-50 sm:col-span-1"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bagian 3: Spesifikasi Lengkap */}
            <div className="flex flex-col gap-4 border-t border-light-outline-variant pt-4">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-variant">
                Spesifikasi Kendaraan (Opsional — hanya isi data resmi)
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="car-engine-cap" className="text-[12px] font-semibold text-light-on-surface">
                    Kapasitas Mesin
                  </label>
                  <input
                    id="car-engine-cap"
                    type="text"
                    maxLength={80}
                    value={form.engineCapacity}
                    onChange={(e) => setForm((f) => ({ ...f, engineCapacity: e.target.value }))}
                    placeholder="Isi sesuai data resmi"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-engine-spec" className="text-[12px] font-semibold text-light-on-surface">
                    Jenis Mesin
                  </label>
                  <input
                    id="car-engine-spec"
                    type="text"
                    maxLength={500}
                    value={form.engineSpec}
                    onChange={(e) => setForm((f) => ({ ...f, engineSpec: e.target.value }))}
                    placeholder="Isi sesuai data resmi"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-fuel" className="text-[12px] font-semibold text-light-on-surface">
                    Jenis Bahan Bakar
                  </label>
                  <input
                    id="car-fuel"
                    type="text"
                    maxLength={60}
                    value={form.fuelType}
                    onChange={(e) => setForm((f) => ({ ...f, fuelType: e.target.value }))}
                    placeholder="Contoh: Bensin"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-trans" className="text-[12px] font-semibold text-light-on-surface">
                    Transmisi
                  </label>
                  <input
                    id="car-trans"
                    type="text"
                    maxLength={120}
                    value={form.transmission}
                    onChange={(e) => setForm((f) => ({ ...f, transmission: e.target.value }))}
                    placeholder="Isi sesuai data resmi"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-seats" className="text-[12px] font-semibold text-light-on-surface">
                    Kapasitas Penumpang
                  </label>
                  <input
                    id="car-seats"
                    type="text"
                    maxLength={60}
                    value={form.seatingCapacity}
                    onChange={(e) => setForm((f) => ({ ...f, seatingCapacity: e.target.value }))}
                    placeholder="Isi sesuai data resmi"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-dim" className="text-[12px] font-semibold text-light-on-surface">
                    Dimensi Kendaraan
                  </label>
                  <input
                    id="car-dim"
                    type="text"
                    maxLength={200}
                    value={form.dimensions}
                    onChange={(e) => setForm((f) => ({ ...f, dimensions: e.target.value }))}
                    placeholder="Panjang x Lebar x Tinggi (mm)"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="car-colors" className="text-[12px] font-semibold text-light-on-surface">
                  Pilihan Warna (pisahkan dengan baris baru atau titik koma)
                </label>
                <textarea
                  id="car-colors"
                  rows={2}
                  maxLength={1000}
                  value={form.availableColors}
                  onChange={(e) => setForm((f) => ({ ...f, availableColors: e.target.value }))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="car-ext" className="text-[12px] font-semibold text-light-on-surface">
                    Fitur Eksterior
                  </label>
                  <textarea
                    id="car-ext"
                    rows={3}
                    maxLength={2000}
                    value={form.exteriorFeatures}
                    onChange={(e) => setForm((f) => ({ ...f, exteriorFeatures: e.target.value }))}
                    placeholder="Satu fitur per baris"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-int" className="text-[12px] font-semibold text-light-on-surface">
                    Fitur Interior
                  </label>
                  <textarea
                    id="car-int"
                    rows={3}
                    maxLength={2000}
                    value={form.interiorFeatures}
                    onChange={(e) => setForm((f) => ({ ...f, interiorFeatures: e.target.value }))}
                    placeholder="Satu fitur per baris"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="car-safety" className="text-[12px] font-semibold text-light-on-surface">
                    Fitur Keselamatan
                  </label>
                  <textarea
                    id="car-safety"
                    rows={3}
                    maxLength={2000}
                    value={form.safetyFeatures}
                    onChange={(e) => setForm((f) => ({ ...f, safetyFeatures: e.target.value }))}
                    placeholder="Satu fitur per baris"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
                  />
                </div>
              </div>
            </div>

            {/* Bagian 4: Multiple Image & Upload Video (Vercel Blob) */}
            <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-4">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-variant">
                Media Kendaraan (Gambar &amp; Video)
              </h3>
              <VehicleMediaFields
                galleryImages={form.galleryImages}
                onChangeGalleryImages={(urls) => setForm((f) => ({ ...f, galleryImages: urls }))}
                videos={form.videos}
                onChangeVideos={(videos) => setForm((f) => ({ ...f, videos }))}
                onUploadingChange={setMediaUploading}
              />
            </div>

            {/* Bagian 5: Pengaturan Publikasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-light-outline-variant pt-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="car-sort" className="text-[12px] font-semibold text-light-on-surface">
                  Urutan Tampil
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
                  <option value="draft">Draf</option>
                  <option value="published">Diterbitkan</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-[13px] font-semibold text-light-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPinned}
                onChange={(e) => setForm((f) => ({ ...f, isPinned: e.target.checked }))}
                className="w-4 h-4 rounded border-light-outline-variant"
              />
              <span>Pin sebagai Top 5 di beranda (maks. {MAX_PINNED_VEHICLES})</span>
            </label>

            <p className="text-[12px] text-light-on-surface-variant">
              Unit terjual dihitung otomatis dari catatan penjualan bulanan di halaman Ringkasan.
              {form.id
                ? ` Saat ini: ${vehicles.find((v) => v.id === form.id)?.soldCount ?? 0} unit.`
                : ""}
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={mediaUploading}
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold disabled:opacity-50"
              >
                Batalkan
              </button>
              <button
                type="submit"
                disabled={pending || mediaUploading}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold disabled:opacity-60"
              >
                {mediaUploading
                  ? "Menunggu unggahan selesai..."
                  : pending
                    ? "Menyimpan..."
                    : form.id
                      ? "Simpan Perubahan"
                      : "Tambah Kendaraan"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus kendaraan?"
        description={`Unit "${deleteTarget?.name ?? ""}" beserta seluruh gambar dan video terkait yang tidak dipakai di tempat lain akan dihapus dari penyimpanan.`}
        confirmLabel="Hapus Data"
        cancelLabel="Batalkan"
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
