"use client";

import { useState } from "react";
import { ChatIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import type { HeroSlideItem } from "@/lib/types";

interface HeroSlideshowProps {
  slides: HeroSlideItem[];
  heroTitle: string | null;
  heroDescription: string | null;
  heroImageUrl: string | null;
  whatsappUrl: string | null;
}

export function HeroSlideshow({
  slides,
  heroTitle,
  heroDescription,
  heroImageUrl,
  whatsappUrl,
}: HeroSlideshowProps) {
  const { t } = useLang();
  const [activeIndex, setActiveIndex] = useState(0);

  const effectiveSlides: HeroSlideItem[] =
    slides.length > 0
      ? slides
      : heroImageUrl
        ? [
            {
              id: "fallback",
              mediaType: "image",
              mediaUrl: heroImageUrl,
              caption: heroTitle,
              altText: heroTitle ?? "Hero banner kendaraan Daihatsu",
              isPublished: true,
              sortOrder: 0,
              updatedAt: "",
            },
          ]
        : [];

  const safeIndex =
    effectiveSlides.length > 0 ? activeIndex % effectiveSlides.length : 0;
  const currentSlide = effectiveSlides[safeIndex];

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-dark-surface text-dark-on-surface min-h-[500px] lg:min-h-[600px] flex items-center"
    >
      <div className="absolute inset-0">
        {effectiveSlides.length > 0 ? (
          effectiveSlides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            if (slide.mediaType === "video") {
              return (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-opacity duration-250 ${
                    isActive ? "opacity-100 z-[1]" : "opacity-0 pointer-events-none z-0"
                  }`}
                >
                  <video
                    src={slide.mediaUrl}
                    controls={isActive}
                    muted
                    playsInline
                    preload="none"
                    aria-label={slide.altText ?? slide.caption ?? `Slide video ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            }
            return (
              <img
                key={slide.id}
                src={slide.mediaUrl}
                alt={slide.altText ?? slide.caption ?? `Slide ${idx + 1}`}
                loading={idx === 0 ? "eager" : "lazy"}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-250 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              />
            );
          })
        ) : (
          <div className="absolute inset-0 bg-[#111113]" aria-hidden="true" />
        )}

        <div
          className="absolute inset-0 z-[2] pointer-events-none bg-dark-surface/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-dark-surface/95 lg:via-dark-surface/75 lg:to-dark-surface/35"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 py-16 flex flex-col justify-between gap-12">
        <div className="max-w-xl flex flex-col gap-4">
          <span className="text-[12px] font-semibold text-dark-on-surface-variant">
            {t.heroEyebrow}
          </span>

          <h1 className="font-display text-[32px] leading-[38px] md:text-[56px] md:leading-[62px] font-bold tracking-[-0.02em] text-dark-on-surface text-balance">
            {heroTitle || t.heroFallbackTitle}
          </h1>

          <p className="text-[15px] leading-[24px] md:text-[18px] md:leading-[28px] text-dark-on-surface/90 max-w-prose">
            {heroDescription || t.heroFallbackDesc}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#katalog"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-dark-on-surface/80 text-dark-on-surface text-[14px] font-semibold hover:bg-dark-on-surface/10 transition-colors duration-150"
            >
              {t.heroCtaCatalog}
            </a>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors duration-150"
              >
                <ChatIcon className="w-4 h-4 text-light-primary" />
                <span>{t.heroCtaWa}</span>
              </a>
            ) : null}
          </div>
        </div>

        {effectiveSlides.length > 1 ? (
          <div className="flex items-center justify-between gap-4 pt-6">
            <span className="text-[12px] font-medium text-dark-on-surface-variant hidden sm:inline">
              Slide {safeIndex + 1} / {effectiveSlides.length}
              {currentSlide?.caption ? ` — ${currentSlide.caption}` : ""}
            </span>

            <div
              role="tablist"
              aria-label="Navigasi slide hero"
              className="flex items-center gap-2 mx-auto sm:mx-0"
            >
              {effectiveSlides.map((slide, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${idx + 1}${slide.caption ? `: ${slide.caption}` : ""}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-colors duration-150 ${
                      active
                        ? "w-8 bg-light-surface-container-lowest"
                        : "w-2 bg-light-surface-container-lowest/45 hover:bg-light-surface-container-lowest/80"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        ) : currentSlide?.caption ? (
          <div className="pt-6">
            <span className="text-[12px] font-medium text-dark-on-surface-variant">
              {currentSlide.caption}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
