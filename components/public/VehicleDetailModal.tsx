"use client";

import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CarIcon,
  ChatIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PlayIcon,
} from "@/components/icons";
import type { VehicleItem } from "@/lib/types";
import {
  buildWhatsappUrl,
  formatPriceLabel,
  formatRupiahWithWords,
  getStartingOtrPrice,
  getVehicleImages,
  splitMultilineList,
} from "@/lib/validation";

const AUTOPLAY_INTERVAL_MS = 4000;

const getFalse = () => false;
const getTrue = () => true;
const subscribeNoop = () => () => {};

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface MediaSlide {
  type: "image" | "video";
  url: string;
  title?: string | null;
  mimeType?: string | null;
}

interface VehicleDetailModalProps {
  vehicle: VehicleItem | null;
  whatsappNumber: string | null;
  onClose: () => void;
}

export function VehicleDetailModal({
  vehicle,
  whatsappNumber,
  onClose,
}: VehicleDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const mounted = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const touchStartX = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getFalse
  );

  const mediaSlides = useMemo<MediaSlide[]>(() => {
    if (!vehicle) return [];
    const slides: MediaSlide[] = [];
    const imgs = getVehicleImages(vehicle);
    for (const url of imgs) {
      slides.push({ type: "image", url });
    }
    if (Array.isArray(vehicle.videos)) {
      for (const v of vehicle.videos) {
        if (v?.url) {
          slides.push({
            type: "video",
            url: v.url,
            title: v.title ?? null,
            mimeType: v.mimeType ?? null,
          });
        }
      }
    }
    return slides;
  }, [vehicle]);

  const currentMedia = mediaSlides[activeIndex % Math.max(1, mediaSlides.length)];
  const safeIndex = mediaSlides.length > 0 ? activeIndex % mediaSlides.length : 0;

  // Lock body scroll and close on Escape.
  useEffect(() => {
    if (!vehicle || !mounted) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const focusIsInside = dialogRef.current?.contains(document.activeElement) ?? false;
        if (!focusIsInside) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      } else if (e.key === "ArrowLeft" && mediaSlides.length > 1) {
        setActiveIndex((prev) => (prev - 1 + mediaSlides.length) % mediaSlides.length);
      } else if (e.key === "ArrowRight" && mediaSlides.length > 1) {
        setActiveIndex((prev) => (prev + 1) % mediaSlides.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [vehicle, onClose, mediaSlides.length, mounted]);

  // Autoplay only when current slide is an image (never interrupt video playback).
  useEffect(() => {
    if (
      !vehicle ||
      !mounted ||
      mediaSlides.length <= 1 ||
      paused ||
      prefersReduced ||
      currentMedia?.type === "video"
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setActiveIndex((prev) => (prev + 1) % mediaSlides.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [vehicle, mounted, mediaSlides.length, paused, prefersReduced, currentMedia?.type, safeIndex]);

  if (!vehicle || !mounted) return null;

  const otr = getStartingOtrPrice(vehicle);
  const waUrl = buildWhatsappUrl(
    whatsappNumber,
    `Halo, saya tertarik dengan unit ${vehicle.name}${
      vehicle.productionYear ? ` (${vehicle.productionYear})` : ""
    }${vehicle.variant ? ` - ${vehicle.variant}` : ""}. Mohon informasi harga OTR dan ketersediaan unit.`
  );

  const specRows: { label: string; value: string }[] = [];
  if (vehicle.productionYear) {
    specRows.push({ label: "Tahun Kendaraan", value: String(vehicle.productionYear) });
  }
  if (vehicle.category) {
    specRows.push({ label: "Tipe / Kategori", value: vehicle.category });
  }
  if (vehicle.engineCapacity) {
    specRows.push({ label: "Kapasitas Mesin", value: vehicle.engineCapacity });
  }
  if (vehicle.engineSpec) {
    specRows.push({ label: "Jenis Mesin", value: vehicle.engineSpec });
  }
  if (vehicle.fuelType) {
    specRows.push({ label: "Jenis Bahan Bakar", value: vehicle.fuelType });
  }
  if (vehicle.transmission) {
    specRows.push({ label: "Transmisi", value: vehicle.transmission });
  }
  if (vehicle.seatingCapacity) {
    specRows.push({ label: "Kapasitas Penumpang", value: vehicle.seatingCapacity });
  }
  if (vehicle.dimensions) {
    specRows.push({ label: "Dimensi Kendaraan", value: vehicle.dimensions });
  }

  const colors = splitMultilineList(vehicle.availableColors);
  const exterior = splitMultilineList(vehicle.exteriorFeatures);
  const interior = splitMultilineList(vehicle.interiorFeatures);
  const safety = splitMultilineList(vehicle.safetyFeatures);
  const variants = Array.isArray(vehicle.variants) ? vehicle.variants : [];

  const hasAnyDetail =
    Boolean(vehicle.description) ||
    specRows.length > 0 ||
    colors.length > 0 ||
    exterior.length > 0 ||
    interior.length > 0 ||
    safety.length > 0 ||
    variants.length > 0 ||
    Boolean(vehicle.variant);

  function handleTouchStart(e: React.TouchEvent) {
    if (mediaSlides.length <= 1 || currentMedia?.type === "video") return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    setPaused(false);
    if (mediaSlides.length <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= 40) {
      setActiveIndex((prev) =>
        delta < 0
          ? (prev + 1) % mediaSlides.length
          : (prev - 1 + mediaSlides.length) % mediaSlides.length
      );
    }
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-detail-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[calc(100svh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-[0_32px_80px_-24px_rgba(0,0,0,0.55)] sm:max-h-[92vh]"
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {vehicle.category ? (
                <span className="inline-flex items-center rounded-full bg-light-surface-container-low px-2.5 py-0.5 text-[11px] font-semibold text-light-on-surface-variant">
                  {vehicle.category}
                </span>
              ) : null}
              {vehicle.productionYear ? (
                <span className="inline-flex items-center rounded-full bg-light-primary px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-light-on-primary">
                  Tahun {vehicle.productionYear}
                </span>
              ) : null}
            </div>
            <h2
              id="vehicle-detail-title"
              className="mt-1 font-headline text-[22px] font-bold leading-tight text-light-on-surface sm:text-[26px]"
            >
              {vehicle.name}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail kendaraan"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface transition-colors hover:bg-light-surface-container"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Konten Scrollable */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Kolom Galeri Foto & Video */}
            <div className="flex flex-col gap-3 bg-light-surface-container-low/50 p-4 sm:p-6 lg:col-span-7">
              <div
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-light-outline-variant bg-dark-surface"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {currentMedia ? (
                  currentMedia.type === "video" ? (
                    <video
                      key={currentMedia.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full bg-black object-contain"
                    >
                      <source
                        src={currentMedia.url}
                        type={currentMedia.mimeType ?? undefined}
                      />
                      Browser Anda tidak mendukung pemutaran video.
                    </video>
                  ) : (
                    <img
                      src={currentMedia.url}
                      alt={`${vehicle.name} - Foto ${safeIndex + 1}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <CarIcon className="h-12 w-12 text-zinc-500" />
                  </div>
                )}

                {mediaSlides.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + mediaSlides.length) % mediaSlides.length
                        )
                      }
                      aria-label="Media sebelumnya"
                      className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/70 text-white backdrop-blur-sm transition-colors hover:bg-zinc-950"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % mediaSlides.length)
                      }
                      aria-label="Media berikutnya"
                      className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/70 text-white backdrop-blur-sm transition-colors hover:bg-zinc-950"
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </button>
                    <span className="absolute right-3 top-3 rounded-full bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] tabular-nums text-white">
                      {safeIndex + 1} / {mediaSlides.length}
                    </span>
                  </>
                ) : null}
              </div>

              {currentMedia?.type === "video" && currentMedia.title ? (
                <p className="text-[13px] font-medium text-light-on-surface-variant">
                  Video: {currentMedia.title}
                </p>
              ) : null}

              {mediaSlides.length > 1 ? (
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {mediaSlides.map((slide, idx) => (
                    <button
                      key={`${slide.type}-${slide.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={
                        slide.type === "video"
                          ? `Putar video ${slide.title || idx + 1}`
                          : `Lihat foto ${idx + 1}`
                      }
                      aria-pressed={idx === safeIndex}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                        idx === safeIndex
                          ? "border-light-primary"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      {slide.type === "video" ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-zinc-900 text-white">
                          <PlayIcon className="h-4 w-4" />
                          <span className="text-[10px] font-semibold">Video</span>
                        </div>
                      ) : (
                        <img
                          src={slide.url}
                          alt={`Pratinjau ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Kolom Harga & Ringkasan */}
            <div className="flex flex-col gap-5 p-5 sm:p-6 lg:col-span-5">
              <div className="rounded-xl border border-light-outline-variant bg-light-surface p-4">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-light-on-surface-variant">
                  {vehicle.productionYear ? `Harga OTR ${vehicle.productionYear}` : "Harga OTR"}
                </span>
                <p className="mt-1 font-headline text-[24px] font-bold tabular-nums text-light-primary">
                  {otr.formatted
                    ? otr.isStartingFrom
                      ? `Mulai dari ${otr.formatted}`
                      : otr.formatted
                    : "Tanya penawaran"}
                </p>
                {vehicle.priceLabel &&
                otr.isStartingFrom &&
                formatPriceLabel(vehicle.priceLabel) === vehicle.priceLabel.trim() ? (
                  <p className="mt-0.5 text-[12px] text-light-on-surface-variant">
                    {vehicle.priceLabel}
                  </p>
                ) : null}
              </div>

              {vehicle.description ? (
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-light-on-surface-variant">
                    Deskripsi Kendaraan
                  </h3>
                  <p className="whitespace-pre-line text-[14px] leading-6 text-light-on-surface">
                    {vehicle.description}
                  </p>
                </div>
              ) : null}

              {variants.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-light-on-surface-variant">
                    Tipe &amp; Varian Kendaraan
                  </h3>
                  <ul className="divide-y divide-light-outline-variant rounded-xl border border-light-outline-variant bg-light-surface">
                    {variants.map((v, idx) => (
                      <li
                        key={`${v.name}-${idx}`}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="font-medium text-light-on-surface">{v.name}</span>
                        <span className="shrink-0 font-mono text-[12px] font-semibold tabular-nums text-light-primary">
                          {v.priceIdr && v.priceIdr > 0
                            ? formatRupiahWithWords(v.priceIdr)
                            : formatPriceLabel(v.priceLabel) || "Tanya harga"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : vehicle.variant ? (
                <div className="flex flex-col gap-1">
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-light-on-surface-variant">
                    Tipe &amp; Varian Kendaraan
                  </h3>
                  <p className="text-[14px] text-light-on-surface">{vehicle.variant}</p>
                </div>
              ) : null}

              {colors.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-light-on-surface-variant">
                    Pilihan Warna
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {colors.map((color, idx) => (
                      <span
                        key={`${color}-${idx}`}
                        className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 text-[12px] font-medium text-light-on-surface"
                      >
                        {color}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-3 text-[14px] font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
                >
                  <ChatIcon className="h-4 w-4" />
                  <span>Konsultasi via WhatsApp</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Bagian Spesifikasi & Fitur Lengkap */}
          {specRows.length > 0 ||
          exterior.length > 0 ||
          interior.length > 0 ||
          safety.length > 0 ? (
            <div className="flex flex-col gap-6 border-t border-light-outline-variant p-5 sm:p-6">
              {specRows.length > 0 ? (
                <div className="flex flex-col gap-3">
                  <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                    Spesifikasi Kendaraan
                  </h3>
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {specRows.map((row) => (
                      <div
                        key={row.label}
                        className="rounded-xl border border-light-outline-variant bg-light-surface p-3.5"
                      >
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-light-on-surface-variant">
                          {row.label}
                        </dt>
                        <dd className="mt-1 text-[14px] font-semibold text-light-on-surface">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              {exterior.length > 0 || interior.length > 0 || safety.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {exterior.length > 0 ? (
                    <div className="rounded-xl border border-light-outline-variant bg-light-surface p-4">
                      <h4 className="text-[13px] font-semibold text-light-on-surface">
                        Fitur Eksterior
                      </h4>
                      <ul className="mt-2.5 flex flex-col gap-1.5 text-[13px] leading-5 text-light-on-surface-variant">
                        {exterior.map((item, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-light-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {interior.length > 0 ? (
                    <div className="rounded-xl border border-light-outline-variant bg-light-surface p-4">
                      <h4 className="text-[13px] font-semibold text-light-on-surface">
                        Fitur Interior
                      </h4>
                      <ul className="mt-2.5 flex flex-col gap-1.5 text-[13px] leading-5 text-light-on-surface-variant">
                        {interior.map((item, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-light-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {safety.length > 0 ? (
                    <div className="rounded-xl border border-light-outline-variant bg-light-surface p-4">
                      <h4 className="text-[13px] font-semibold text-light-on-surface">
                        Fitur Keselamatan
                      </h4>
                      <ul className="mt-2.5 flex flex-col gap-1.5 text-[13px] leading-5 text-light-on-surface-variant">
                        {safety.map((item, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-light-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : !hasAnyDetail ? (
            <div className="border-t border-light-outline-variant p-5 text-center text-[13px] text-light-on-surface-variant sm:p-6">
              Detail spesifikasi kendaraan belum dilengkapi. Silakan hubungi kami via WhatsApp untuk informasi terbaru.
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
