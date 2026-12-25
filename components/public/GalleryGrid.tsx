"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import type { GalleryItem } from "@/lib/types";

function buildLoopItems(items: GalleryItem[], minPerLoop = 6): GalleryItem[] {
  if (items.length === 0) return [];
  const result: GalleryItem[] = [];
  while (result.length < minPerLoop) {
    result.push(...items);
  }
  return result;
}

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const { t } = useLang();
  const prefersReduced = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const selected =
    selectedIndex !== null && selectedIndex >= 0 && selectedIndex < items.length
      ? items[selectedIndex]
      : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowRight" && items.length > 1) {
        setSelectedIndex((prev) =>
          prev === null ? 0 : (prev + 1) % items.length
        );
      } else if (event.key === "ArrowLeft" && items.length > 1) {
        setSelectedIndex((prev) =>
          prev === null ? 0 : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [selectedIndex, items.length]);

  const marqueeItems = useMemo(() => {
    return buildLoopItems(items, 8);
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  const indexById = new Map(items.map((item, idx) => [item.id, idx]));

  const renderTile = (
    item: GalleryItem,
    key: string,
    sizeClass: string,
    isDuplicate: boolean
  ) => {
    const label = item.title ?? item.altText ?? "Galeri Daihatsu";
    const realIdx = indexById.get(item.id) ?? 0;

    return (
      <figure
        key={key}
        aria-hidden={isDuplicate ? "true" : undefined}
        className={`group relative shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 ${sizeClass}`}
      >
        <button
          type="button"
          tabIndex={isDuplicate ? -1 : 0}
          onClick={() => setSelectedIndex(realIdx)}
          aria-label={isDuplicate ? undefined : `${t.galleryOpenLabel}: ${label}`}
          className="relative block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <img
            src={item.imageUrl}
            alt={isDuplicate ? "" : item.altText ?? label}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/45 group-focus-within:bg-black/45"
            aria-hidden="true"
          />
          {item.title ? (
            <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3.5 py-3 text-[13px] font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
              <span className="line-clamp-2">{item.title}</span>
            </figcaption>
          ) : null}
        </button>
      </figure>
    );
  };

  return (
    <>
      {prefersReduced ? (
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 sm:grid-cols-3 md:px-8 lg:grid-cols-4">
          {items.map((item) =>
            renderTile(item, item.id, "aspect-[4/3] w-full", false)
          )}
        </div>
      ) : (
        <div className="gallery-marquee-root overflow-hidden">
          <div className="flex w-max">
            <div className="gallery-track-left flex items-stretch gap-3 sm:gap-4">
              {marqueeItems.map((item, idx) => {
                const isPortrait = idx % 3 === 1;
                const sizeClass = isPortrait
                  ? "h-[190px] sm:h-[230px] lg:h-[260px] aspect-[3/4]"
                  : "h-[190px] sm:h-[230px] lg:h-[260px] aspect-[16/10]";
                return renderTile(
                  item,
                  `row-a-${item.id}-${idx}`,
                  sizeClass,
                  idx >= items.length
                );
              })}
              {marqueeItems.map((item, idx) => {
                const isPortrait = idx % 3 === 1;
                const sizeClass = isPortrait
                  ? "h-[190px] sm:h-[230px] lg:h-[260px] aspect-[3/4]"
                  : "h-[190px] sm:h-[230px] lg:h-[260px] aspect-[16/10]";
                return renderTile(
                  item,
                  `row-b-${item.id}-${idx}`,
                  sizeClass,
                  true
                );
              })}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selected ? (
          <motion.div
            key="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title ?? t.galleryDialogLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => setSelectedIndex(null)}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: prefersReduced ? 0 : 12,
                scale: prefersReduced ? 1 : 0.98,
              }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: prefersReduced ? 0 : 8,
                scale: prefersReduced ? 1 : 0.99,
              }}
              transition={{
                duration: prefersReduced ? 0 : 0.22,
                ease: [0.2, 0, 0, 1],
              }}
              className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-dark-surface text-dark-on-surface shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
                <div className="min-w-0 flex items-center gap-3">
                  {items.length > 1 && selectedIndex !== null ? (
                    <span className="shrink-0 font-mono text-[12px] tabular-nums text-zinc-400">
                      {selectedIndex + 1} / {items.length}
                    </span>
                  ) : null}
                  {selected.title ? (
                    <span className="truncate text-[14px] font-semibold text-white">
                      {selected.title}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1.5">
                  {items.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIndex((prev) =>
                            prev === null
                              ? 0
                              : (prev - 1 + items.length) % items.length
                          )
                        }
                        aria-label="Gambar sebelumnya"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-200 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                      >
                        <ChevronLeftIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIndex((prev) =>
                            prev === null ? 0 : (prev + 1) % items.length
                          )
                        }
                        aria-label="Gambar berikutnya"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-200 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                      >
                        <ChevronRightIcon />
                      </button>
                    </>
                  ) : null}
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    aria-label={t.galleryCloseLabel}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-200 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
              <div className="flex max-h-[78vh] items-center justify-center bg-black/40">
                <img
                  src={selected.imageUrl}
                  alt={selected.altText ?? selected.title ?? "Dokumentasi Daihatsu"}
                  className="max-h-[78vh] w-auto max-w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
