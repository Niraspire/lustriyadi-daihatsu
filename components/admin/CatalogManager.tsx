"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import {
  discardUnreferencedMediaAction,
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
  formatIndonesianPriceInput,
  formatRupiahWithWords,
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

const SPECIFICATION_FIELDS = [
  { key: "engineCapacity", label: "Kapasitas Mesin", maxLength: 80 },
  { key: "engineSpec", label: "Spesifikasi Mesin", maxLength: 500 },
  { key: "fuelType", label: "Jenis Bahan Bakar", maxLength: 60 },
  { key: "transmission", label: "Transmisi", maxLength: 120 },
  { key: "seatingCapacity", label: "Kapasitas Penumpang", maxLength: 60 },
  { key: "dimensions", label: "Dimensi Kendaraan", maxLength: 200 },
  { key: "exteriorFeatures", label: "Fitur Eksterior", maxLength: 1000 },
  { key: "interiorFeatures", label: "Fitur Interior", maxLength: 1000 },
  { key: "safetyFeatures", label: "Fitur Keselamatan", maxLength: 1000 },
  { key: "availableColors", label: "Pilihan Warna", maxLength: 500 },
] as const satisfies readonly {
  key: keyof Pick<
    VehicleFormState,
    | "engineCapacity"
    | "engineSpec"
    | "fuelType"
    | "transmission"
    | "seatingCapacity"
    | "dimensions"
    | "exteriorFeatures"
    | "interiorFeatures"
    | "safetyFeatures"
    | "availableColors"
  >;
  label: string;
  maxLength: number;
}[];

interface VehicleFormState {
  id: string | null;
  name: string;
  category: string;
  variant: string;
  description: string;
  priceLabel: string;
  priceFromIdr: string;
  imageUrl: string | null;
  galleryImages: string[];
  videos: VehicleVideoItem[];
  productionYear: string;
  engineCapacity: string;
  engineSpec: string;
  fuelType: string;
  transmission: string;
  seatingCapacity: string;
  dimensions: string;
  exteriorFeatures: string;
  interiorFeatures: string;
  safetyFeatures: string;
  availableColors: string;
  variants: { name: string; priceIdr: string; priceLabel: string }[];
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
  priceLabel: "",
  priceFromIdr: "",
  imageUrl: null,
  galleryImages: [],
  videos: [],
  productionYear: "",
  engineCapacity: "",
  engineSpec: "",
  fuelType: "",
  transmission: "",
  seatingCapacity: "",
  dimensions: "",
  exteriorFeatures: "",
  interiorFeatures: "",
  safetyFeatures: "",
  availableColors: "",
  variants: [],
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
  const [pending, startTransition] = useTransition();
  const [mediaUploading, setMediaUploading] = useState(false);
  const handleMediaUploadingChange = useCallback((uploading: boolean) => {
    setMediaUploading(uploading);
  }, []);

  const pinnedCount = vehicles.filter((v) => v.isPinned).length;
  const parsedPricePreview = parseOptionalPriceIdr(form.priceFromIdr);
  const filteredVehicles = vehicles.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name.toLowerCase().includes(q) ||
      (v.variant ?? "").toLowerCase().includes(q) ||
      (v.category ?? "").toLowerCase().includes(q)
    );
  });

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, sortOrder: String(vehicles.length) });
    setModalOpen(true);
  }

  function openEdit(v: VehicleItem) {
    const galleryImages = getVehicleImages(v);
    setForm({
      id: v.id,
      name: v.name,
      category: v.category ?? "",
      variant: v.variant ?? "",
      description: v.description ?? "",
      priceLabel: v.priceLabel ?? "",
      priceFromIdr: v.priceFromIdr ? formatIndonesianPriceInput(v.priceFromIdr) : "",
      imageUrl: galleryImages[0] ?? v.imageUrl,
      galleryImages,
      videos: Array.isArray(v.videos) ? v.videos : [],
      productionYear: v.productionYear ? String(v.productionYear) : "",
      engineCapacity: v.engineCapacity ?? "",
      engineSpec: v.engineSpec ?? "",
      fuelType: v.fuelType ?? "",
      transmission: v.transmission ?? "",
      seatingCapacity: v.seatingCapacity ?? "",
      dimensions: v.dimensions ?? "",
      exteriorFeatures: v.exteriorFeatures ?? "",
      interiorFeatures: v.interiorFeatures ?? "",
      safetyFeatures: v.safetyFeatures ?? "",
      availableColors: v.availableColors ?? "",
      variants: Array.isArray(v.variants)
        ? v.variants.map((item) => ({
            name: item.name,
            priceIdr: item.priceIdr ? formatIndonesianPriceInput(item.priceIdr) : "",
            priceLabel: item.priceLabel ?? "",
          }))
        : [],
      sortOrder: String(v.sortOrder),
      isPublished: v.isPublished,
      isPinned: v.isPinned,
    });
    setModalOpen(true);
  }

  function closeForm() {
    const uploadedUrls = Array.from(
      new Set([...form.galleryImages, ...form.videos.map((video) => video.url)])
    );
    setModalOpen(false);
    if (uploadedUrls.length === 0) return;
    startTransition(async () => {
      const result = await discardUnreferencedMediaAction(uploadedUrls);
      if (!result.ok) showFeedback(false, result.message);
    });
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
        priceLabel: form.priceLabel,
        priceFromIdr: form.priceFromIdr || null,
        productionYear: form.productionYear || null,
        engineCapacity: form.engineCapacity,
        engineSpec: form.engineSpec,
        fuelType: form.fuelType,
        transmission: form.transmission,
        seatingCapacity: form.seatingCapacity,
        dimensions: form.dimensions,
        exteriorFeatures: form.exteriorFeatures,
        interiorFeatures: form.interiorFeatures,
        safetyFeatures: form.safetyFeatures,
        availableColors: form.availableColors,
        variants: form.variants,
        imageUrl: form.galleryImages[0] ?? form.imageUrl,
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
            Top 5 beranda (pin): {pinnedCount} / {MAX_PINNED_VEHICLES} model. Semua unit published tampil di /katalog.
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
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-150"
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

      {filteredVehicles.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
          <CarIcon className="w-6 h-6 text-light-outline" />
          <p className="text-[14px] text-light-on-surface-variant">
            {vehicles.length === 0
              ? "Belum ada kendaraan. Klik Tambah kendaraan untuk mulai mengisi katalog."
              : "Tidak ada kendaraan yang cocok dengan pencarian."}
          </p>
        </div>
      ) : view === "list" ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
          {filteredVehicles.map((v) => (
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
                    {v.isPinned ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-chart-blue-tint text-light-on-surface">
                        Top 5
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-light-on-surface-variant">
                    <span>{v.category || "-"}</span>
                    <span className="font-mono tabular-nums">
                      {getStartingOtrPrice(v).formatted || "Tanpa harga"}
                    </span>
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
                  {v.isPinned ? "Unpin" : "Pin Top 5"}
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
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVehicles.map((v) => (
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
                    {getStartingOtrPrice(v).formatted || "Tanpa harga"}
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
          ))}
        </div>
      )}

      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vehicle-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-4"
          onClick={closeForm}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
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
                onClick={closeForm}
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
                  Label harga / wilayah (opsional)
                </label>
                <input
                  id="car-price"
                  type="text"
                  maxLength={120}
                  value={form.priceLabel}
                  onChange={(e) => setForm((f) => ({ ...f, priceLabel: e.target.value }))}
                  placeholder="Contoh: OTR Jateng & DIY"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="car-price-idr" className="text-[12px] font-semibold text-light-on-surface">
                  Harga OTR numerik (opsional)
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
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-[13px] tabular-nums"
                />
                {parsedPricePreview.error ? (
                  <span className="text-[11px] text-light-error">{parsedPricePreview.error}</span>
                ) : parsedPricePreview.value ? (
                  <span className="text-[11px] text-light-primary">
                    Tampilan: {formatRupiahWithWords(parsedPricePreview.value)}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="car-year" className="text-[12px] font-semibold text-light-on-surface">
                  Tahun produksi (1990–2100)
                </label>
                <input
                  id="car-year"
                  type="number"
                  min={1990}
                  max={2100}
                  value={form.productionYear}
                  onChange={(e) => setForm((f) => ({ ...f, productionYear: e.target.value }))}
                  placeholder="2026"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-[13px] tabular-nums"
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

            <section className="flex flex-col gap-3 border-t border-light-outline-variant pt-4">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-variant">
                Spesifikasi kendaraan (opsional)
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SPECIFICATION_FIELDS.map(({ key, label, maxLength }) => (
                  <label key={key} className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-light-on-surface">{label}</span>
                    {["engineSpec", "exteriorFeatures", "interiorFeatures", "safetyFeatures", "availableColors"].includes(key) ? (
                      <textarea
                        rows={2}
                        maxLength={maxLength}
                        value={form[key]}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[13px]"
                      />
                    ) : (
                      <input
                        type="text"
                        maxLength={maxLength}
                        value={form[key]}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[13px]"
                      />
                    )}
                  </label>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-3 border-t border-light-outline-variant pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-variant">
                  Tipe &amp; varian kendaraan
                </h3>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({
                    ...f,
                    variants: [...f.variants, { name: "", priceIdr: "", priceLabel: "" }],
                  }))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[12px] font-semibold"
                >
                  Tambah varian
                </button>
              </div>
              {form.variants.length === 0 ? (
                <p className="text-[12px] text-light-on-surface-variant">
                  Kosongkan bila detail varian belum tersedia.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {form.variants.map((variant, index) => (
                    <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <input
                        type="text"
                        maxLength={120}
                        value={variant.name}
                        onChange={(e) => setForm((f) => ({
                          ...f,
                          variants: f.variants.map((row, i) => i === index ? { ...row, name: e.target.value } : row),
                        }))}
                        placeholder="Nama varian"
                        aria-label={`Nama varian ${index + 1}`}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 text-[13px] sm:col-span-4"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={variant.priceIdr}
                        onChange={(e) => setForm((f) => ({
                          ...f,
                          variants: f.variants.map((row, i) => i === index
                            ? { ...row, priceIdr: formatIndonesianPriceInput(e.target.value) }
                            : row),
                        }))}
                        placeholder="Harga, mis. 164.400.000"
                        aria-label={`Harga varian ${index + 1}`}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-[13px] sm:col-span-4"
                      />
                      <input
                        type="text"
                        maxLength={80}
                        value={variant.priceLabel}
                        onChange={(e) => setForm((f) => ({
                          ...f,
                          variants: f.variants.map((row, i) => i === index ? { ...row, priceLabel: e.target.value } : row),
                        }))}
                        placeholder="Label harga (opsional)"
                        aria-label={`Label harga varian ${index + 1}`}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 text-[13px] sm:col-span-3"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({
                          ...f,
                          variants: f.variants.filter((_, i) => i !== index),
                        }))}
                        aria-label={`Hapus varian ${index + 1}`}
                        className="rounded border border-light-outline-variant px-2 py-2 text-[12px] font-semibold text-light-error sm:col-span-1"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <VehicleMediaFields
              galleryImages={form.galleryImages}
              onChangeGalleryImages={(galleryImages) => setForm((f) => ({
                ...f,
                galleryImages,
                imageUrl: galleryImages[0] ?? null,
              }))}
              videos={form.videos}
              onChangeVideos={(videos) => setForm((f) => ({ ...f, videos }))}
              onUploadingChange={handleMediaUploadingChange}
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending || mediaUploading}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold disabled:opacity-60"
              >
                {mediaUploading ? "Menunggu upload selesai..." : pending ? "Menyimpan..." : "Simpan kendaraan"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus kendaraan?"
        description={`Unit "${deleteTarget?.name ?? ""}" akan dihapus dari katalog dan file gambar di penyimpanan akan dibersihkan.`}
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
