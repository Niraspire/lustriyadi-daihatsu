"use client";

import { useState } from "react";
import { CloseIcon } from "@/components/icons";
import type { GalleryItem } from "@/lib/types";

export function GalleryGrid({
  items,
  emptyText,
}: {
  items: GalleryItem[];
  emptyText: string;
}) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-8 text-center text-[14px] text-light-on-surface-variant">
        {emptyText}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item, idx) => (
          <figure
            key={item.id}
            className={`rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest ${
              idx === 0 && items.length >= 3 ? "sm:col-span-2" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => setSelected(item)}
              className="w-full text-left block group"
              aria-label={`Perbesar gambar ${item.title ?? item.altText ?? "galeri"}`}
            >
              <div className={`w-full overflow-hidden bg-light-surface-container-low ${idx === 0 && items.length >= 3 ? "h-64" : "h-44"}`}>
                <img
                  src={item.imageUrl}
                  alt={item.altText ?? item.title ?? "Dokumentasi Daihatsu"}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-250 group-hover:scale-[1.02]"
                />
              </div>
              {item.title ? (
                <figcaption className="px-4 py-2.5 border-t border-light-outline-variant text-[13px] text-light-on-surface">
                  {item.title}
                </figcaption>
              ) : null}
            </button>
          </figure>
        ))}
      </div>

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title ?? "Pratinjau gambar galeri"}
          className="fixed inset-0 z-50 bg-dark-surface/80 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-3xl w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-light-outline-variant">
              <span className="text-[14px] font-semibold text-light-on-surface truncate">
                {selected.title ?? selected.altText ?? "Galeri"}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup pratinjau gambar"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="bg-dark-surface flex items-center justify-center max-h-[75vh]">
              <img
                src={selected.imageUrl}
                alt={selected.altText ?? selected.title ?? "Dokumentasi Daihatsu"}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
