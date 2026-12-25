"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRightIcon, CarIcon, ChatIcon, CloseIcon } from "@/components/icons";
import { LanguageProvider, useLang } from "@/components/public/LanguageContext";
import { VehicleDetailModal } from "@/components/public/VehicleDetailModal";
import { VehicleImageSlider } from "@/components/public/VehicleImageSlider";
import type { SiteSettings, VehicleItem } from "@/lib/types";
import {
  buildWhatsappUrl,
  getStartingOtrPrice,
  getVehicleImages,
} from "@/lib/validation";

interface CatalogClientProps {
  configured: boolean;
  error: boolean;
  settings: SiteSettings;
  vehicles: VehicleItem[];
}

function CatalogInner({ configured, error, settings, vehicles }: CatalogClientProps) {
  const { lang, setLang, t } = useLang();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleItem | null>(null);

  const brandName = settings.salesName || "Daihatsu Purwokerto";
  const mainWaUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    settings.whatsappMessage ||
      "Halo, saya ingin konsultasi pilihan unit Daihatsu area Purwokerto."
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const v of vehicles) {
      if (v.category?.trim()) set.add(v.category.trim());
    }
    return Array.from(set);
  }, [vehicles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (selectedCategory !== "all" && (v.category ?? "").trim() !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        (v.variant ?? "").toLowerCase().includes(q)
      );
    });
  }, [vehicles, search, selectedCategory]);

  return (
    <div className="flex min-h-screen flex-col bg-light-surface">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant/80 bg-light-surface-container-lowest/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded"
            aria-label={`${brandName} — ${t.navHome}`}
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={brandName}
                className="h-9 w-9 shrink-0 object-contain"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary">
                <CarIcon />
              </span>
            )}
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-headline text-[15px] font-semibold leading-tight text-light-on-surface">
                {brandName}
              </span>
              <span className="truncate text-[11px] leading-tight text-light-on-surface-variant">
                {settings.serviceArea
                  ? `Personal Sales • ${
                      lang === "en" ? t.serviceAreaText : settings.serviceArea
                    }`
                  : t.personalSalesLabel}
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 text-[13px] font-semibold text-light-on-surface transition-colors duration-200 hover:bg-light-surface-container"
            >
              {t.navHome}
            </Link>
            <button
              type="button"
              onClick={() => setLang(lang === "id" ? "en" : "id")}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[12px] font-semibold text-light-on-surface transition-colors duration-200 hover:bg-light-surface-container"
            >
              {lang === "id" ? "ID" : "EN"}
            </button>
            {mainWaUrl ? (
              <a
                href={mainWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-2 rounded-full bg-light-primary px-4 py-2 text-[13px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container sm:inline-flex"
              >
                <ChatIcon className="h-4 w-4" />
                <span>{t.navWa}</span>
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-5 py-12 md:px-8 md:py-16">
        <div className="flex flex-col gap-3">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
            {t.catalogEyebrow}
          </span>
          <h1 className="font-headline text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-tight tracking-[-0.02em] text-light-on-surface">
            {lang === "en" ? "Daihatsu Vehicle Catalog" : "Katalog Kendaraan Daihatsu"}
          </h1>
          <p className="max-w-2xl text-[15px] leading-7 text-light-on-surface-variant">
            {t.catalogDesc}
          </p>
        </div>

        {!configured || error ? (
          <div
            role="status"
            className="rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-[13px] text-light-on-surface-variant"
          >
            {!configured
              ? "Database belum dikonfigurasi."
              : "Sebagian data katalog sementara belum dapat dimuat."}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 md:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <label htmlFor="catalog-search" className="sr-only">
                {lang === "en" ? "Search vehicle name or variant" : "Cari nama atau varian kendaraan"}
              </label>
              <input
                id="catalog-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Search model or variant (e.g. Terios, Sigra)..."
                    : "Cari model atau varian (contoh: Terios, Sigra)..."
                }
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 pr-10 text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-light-on-surface-variant hover:bg-light-surface-container"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <span className="font-mono text-[12px] tabular-nums text-light-on-surface-variant">
              {filtered.length} {lang === "en" ? "models" : "model"}
            </span>
          </div>

          {categories.length > 0 ? (
            <div
              role="group"
              aria-label={lang === "en" ? "Filter by category" : "Filter kategori"}
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  selectedCategory === "all"
                    ? "bg-light-primary text-light-on-primary"
                    : "border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                {lang === "en" ? "All Categories" : "Semua Kategori"}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    selectedCategory === cat
                      ? "bg-light-primary text-light-on-primary"
                      : "border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-12 text-center">
            <CarIcon className="h-7 w-7 text-light-outline" />
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              {vehicles.length === 0
                ? t.catalogEmptyTitle
                : lang === "en"
                  ? "No matching vehicles found"
                  : "Kendaraan tidak ditemukan"}
            </h2>
            <p className="max-w-md text-[14px] leading-6 text-light-on-surface-variant">
              {vehicles.length === 0
                ? t.catalogEmptyDesc
                : lang === "en"
                  ? "Try clearing your search keyword or selecting another category."
                  : "Coba ubah kata kunci pencarian atau pilih kategori lain."}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              {search || selectedCategory !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("all");
                  }}
                  className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-5 py-2.5 text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                >
                  {lang === "en" ? "Reset filter" : "Reset filter"}
                </button>
              ) : null}
              {mainWaUrl ? (
                <a
                  href={mainWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-[13px] font-semibold text-light-on-primary hover:bg-light-primary-container"
                >
                  <ChatIcon className="h-4 w-4" />
                  <span>{t.ctaBandBtn}</span>
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((vehicle) => {
              const waUrl = buildWhatsappUrl(
                settings.whatsappNumber,
                `Halo, saya tertarik dengan unit ${vehicle.name}${vehicle.variant ? ` (${vehicle.variant})` : ""}. Mohon informasi lebih lanjut.`
              );
              const images = getVehicleImages(vehicle);
              const videoCount = Array.isArray(vehicle.videos) ? vehicle.videos.length : 0;
              const otr = getStartingOtrPrice(vehicle);
              return (
                <article
                  key={vehicle.id}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest transition-shadow duration-300 hover:shadow-[0_24px_48px_-32px_rgba(0,0,0,0.35)]"
                >
                  <VehicleImageSlider
                    vehicleName={vehicle.name}
                    images={images}
                    videoCount={videoCount}
                    aspectClassName="aspect-[16/10]"
                    onOpenDetail={() => setSelectedVehicle(vehicle)}
                    badges={
                      vehicle.category ? (
                        <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-zinc-900 backdrop-blur-sm">
                          {vehicle.category}
                        </span>
                      ) : null
                    }
                  />

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex flex-col gap-1.5">
                      <h2 className="font-headline text-[20px] font-semibold leading-tight text-light-on-surface">
                        <button
                          type="button"
                          onClick={() => setSelectedVehicle(vehicle)}
                          className="text-left transition-colors hover:text-light-primary hover:underline focus-visible:rounded"
                        >
                          {vehicle.name}
                        </button>
                      </h2>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-light-on-surface-variant">
                          {vehicle.productionYear ? `OTR ${vehicle.productionYear}` : "OTR"}
                        </span>
                        <span className="font-mono text-[14px] font-semibold tabular-nums text-light-primary">
                          {otr.formatted
                            ? otr.isStartingFrom
                              ? `Mulai dari ${otr.formatted}`
                              : otr.formatted
                            : t.askPrice}
                        </span>
                      </div>
                    </div>

                    {vehicle.description ? (
                      <p className="line-clamp-3 text-[14px] leading-6 text-light-on-surface-variant">
                        {vehicle.description}
                      </p>
                    ) : null}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-light-outline-variant pt-4">
                      <span className="text-[12px] text-light-on-surface-variant">
                        {vehicle.variant || t.catalogVariantFallback}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedVehicle(vehicle)}
                          className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 text-[13px] font-semibold text-light-on-surface transition-colors duration-200 hover:bg-light-surface-container"
                        >
                          Lihat Detail
                        </button>
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-light-primary px-4 py-2 text-[13px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container"
                          >
                            <ChatIcon className="h-4 w-4" />
                            <span>{t.askUnit}</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="flex justify-center pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span>Kembali ke Beranda</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <VehicleDetailModal
        key={selectedVehicle?.id ?? "closed"}
        vehicle={selectedVehicle}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
}

export function CatalogClient(props: CatalogClientProps) {
  return (
    <LanguageProvider>
      <CatalogInner {...props} />
    </LanguageProvider>
  );
}
