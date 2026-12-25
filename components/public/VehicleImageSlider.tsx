"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
} from "@/components/icons";

const AUTOPLAY_INTERVAL_MS = 4000;

const getFalse = () => false;
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface VehicleImageSliderProps {
  vehicleName: string;
  images: string[];
  videoCount?: number;
  aspectClassName?: string;
  onOpenDetail?: () => void;
  badges?: React.ReactNode;
}

export function VehicleImageSlider({
  vehicleName,
  images,
  videoCount = 0,
  aspectClassName = "aspect-[16/10]",
  onOpenDetail,
  badges,
}: VehicleImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const swipedRef = useRef(false);

  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getFalse
  );

  const count = images.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused || prefersReduced) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, prefersReduced, safeIndex]);

  function goPrev(e?: React.MouseEvent) {
    e?.stopPropagation();
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }

  function goNext(e?: React.MouseEvent) {
    e?.stopPropagation();
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }

  function handleTouchStart(e: React.TouchEvent) {
    if (count <= 1) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
    swipedRef.current = false;
    setPaused(true);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    setPaused(false);
    if (count <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= 36) {
      swipedRef.current = true;
      if (delta < 0) {
        setActiveIndex((prev) => (prev + 1) % count);
      } else {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    }
  }

  function handleSurfaceClick() {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    onOpenDetail?.();
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-light-surface-container-low select-none ${aspectClassName} ${
        onOpenDetail ? "cursor-pointer" : ""
      }`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleSurfaceClick}
      role={onOpenDetail ? "button" : undefined}
      tabIndex={onOpenDetail ? 0 : undefined}
      aria-label={onOpenDetail ? `Lihat detail ${vehicleName}` : undefined}
      onKeyDown={
        onOpenDetail
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenDetail();
              }
            }
          : undefined
      }
    >
      {count > 0 ? (
        <div
          className="flex h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
        >
          {images.map((url, idx) => (
            <div key={`${url}-${idx}`} className="h-full w-full shrink-0">
              <img
                src={url}
                alt={`${vehicleName}${count > 1 ? ` - Foto ${idx + 1}` : ""}`}
                loading={idx === 0 ? "lazy" : "eager"}
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-dark-surface">
          <CarIcon className="h-10 w-10 text-zinc-500" />
        </div>
      )}

      {badges}

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={`Gambar sebelumnya untuk ${vehicleName}`}
            className="absolute left-2.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/60 text-white backdrop-blur-sm transition-opacity duration-200 hover:bg-zinc-950/85 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={`Gambar berikutnya untuk ${vehicleName}`}
            className="absolute right-2.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/60 text-white backdrop-blur-sm transition-opacity duration-200 hover:bg-zinc-950/85 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>

          <div
            className="absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Tampilkan foto ${idx + 1} dari ${count}`}
                aria-pressed={idx === safeIndex}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === safeIndex
                    ? "w-5 bg-white shadow-sm"
                    : "w-1.5 bg-white/60 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}

      {videoCount > 0 ? (
        <span
          className="absolute bottom-2.5 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-zinc-950/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm"
          aria-label={`Tersedia ${videoCount} video kendaraan`}
        >
          <PlayIcon className="h-3 w-3" />
          <span>{videoCount > 1 ? `${videoCount} Video` : "Video"}</span>
        </span>
      ) : null}
    </div>
  );
}
