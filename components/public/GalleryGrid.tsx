"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CloseIcon, ImageIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import type { GalleryItem } from "@/lib/types";

export function GalleryGrid({
  items,
  emptyText,
}: {
  items: GalleryItem[];
  emptyText: string;
}) {
  const { t } = useLang();
  const prefersReduced = useReducedMotion();
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!selected) return;

    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
      } else if (event.key === "Tab") {
        // The close button is the only focusable control in the lightbox.
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [selected]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
        <ImageIcon className="h-6 w-6 text-light-outline" />
        <p className="text-[14px] text-light-on-surface-variant">{emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item, idx) => {
          const featured = idx === 0 && items.length >= 3;
          // With an even item count the featured tile leaves the final grid
          // slot empty; spanning the last tile across both columns balances it.
          const wideLast =
            !featured &&
            items.length >= 4 &&
            items.length % 2 === 0 &&
            idx === items.length - 1;
          const wide = featured || wideLast;
          const label = item.title ?? item.altText ?? "Galeri";
          return (
            <figure
              key={item.id}
              data-reveal
              style={
                {
                  "--reveal-delay": `${Math.min(idx, 5) * 55}ms`,
                } as CSSProperties
              }
              className={`group overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest ${
                wide ? "sm:col-span-2" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="block w-full text-left"
                aria-label={`${t.galleryOpenLabel}: ${label}`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-light-surface-container-low ${
                    wide ? "aspect-[16/9] sm:aspect-[2/1]" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.altText ?? label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70"
                    aria-hidden="true"
                  />
                  {item.title ? (
                    <figcaption className="absolute inset-x-0 bottom-0 px-4 py-3 text-[13px] font-medium text-white">
                      {item.title}
                    </figcaption>
                  ) : null}
                </div>
              </button>
            </figure>
          );
        })}
      </div>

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
            onClick={() => setSelected(null)}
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
                <span className="truncate text-[14px] font-semibold text-white">
                  {selected.title ?? selected.altText ?? "Galeri"}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label={t.galleryCloseLabel}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-200 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                >
                  <CloseIcon />
                </button>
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
