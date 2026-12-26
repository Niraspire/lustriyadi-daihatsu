"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRightIcon, ChatIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import type { HeroSlideItem } from "@/lib/types";

interface HeroSlideshowProps {
  slides: HeroSlideItem[];
  heroTitle: string | null;
  heroDescription: string | null;
  heroImageUrl: string | null;
  whatsappUrl: string | null;
}

const AUTOPLAY_MS = 3000;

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

function subscribeMobile(onChange: () => void) {
  const query = window.matchMedia("(max-width: 767px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function getMobile() {
  return window.matchMedia("(max-width: 767px)").matches;
}

export function HeroSlideshow({
  slides,
  heroTitle,
  heroDescription,
  heroImageUrl,
  whatsappUrl,
}: HeroSlideshowProps) {
  const { lang, t } = useLang();
  const [activeIndex, setActiveIndex] = useState(0);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [failedSlideIds, setFailedSlideIds] = useState<Set<string>>(() => new Set());
  // Media queries and mount state come from external stores so SSR and the
  // hydration render match (server snapshot = static, no parallax).
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getFalse
  );
  const isMobile = useSyncExternalStore(subscribeMobile, getMobile, getFalse);
  const mounted = useSyncExternalStore(subscribeNoop, getTrue, getFalse);

  const sectionRef = useRef<HTMLElement>(null);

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

  const autoplayActive = effectiveSlides.length > 1 && !prefersReduced;

  useEffect(() => {
    if (!autoplayActive || interactionPaused) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setActiveIndex((prev) => (prev + 1) % effectiveSlides.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [autoplayActive, interactionPaused, effectiveSlides.length, activeIndex]);

  // Subtle scroll-linked parallax: background media and gradient scrim move at
  // different speeds while headline and CTA stay fixed. Disabled on mobile and
  // when the visitor prefers reduced motion.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const backdropY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const scrimY = useTransform(scrollYProgress, [0, 1], ["0%", "6%"]);
  // Gate on mount so the server and first client render share the same static
  // style; Motion attaches the scroll-linked transform after hydration.
  const parallaxActive = mounted && !prefersReduced && !isMobile;

  return (
    <section
      id="beranda"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="on-dark relative isolate flex min-h-svh flex-col overflow-hidden bg-dark-surface text-dark-on-surface"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setInteractionPaused(false);
        }
      }}
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          style={parallaxActive ? { y: backdropY, scale: 1.05 } : { scale: 1.05 }}
          className="motion-layer absolute inset-0"
        >
          {effectiveSlides.length > 0 ? (
            effectiveSlides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              if (failedSlideIds.has(slide.id)) {
                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 bg-dark-surface transition-opacity duration-700 ease-out ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                );
              }

              if (slide.mediaType === "video") {
                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <video
                      src={slide.mediaUrl}
                      controls={isActive}
                      muted
                      playsInline
                      preload="none"
                      tabIndex={isActive ? 0 : -1}
                      aria-label={
                        slide.altText ??
                        slide.caption ??
                        `${t.heroSlideWord} ${idx + 1}`
                      }
                      onError={() =>
                        setFailedSlideIds((previous) => new Set(previous).add(slide.id))
                      }
                      className="h-[58svh] w-full object-cover object-[center_35%] md:h-full md:object-center"
                    />
                  </div>
                );
              }

              return (
                <img
                  key={slide.id}
                  src={slide.mediaUrl}
                  alt={slide.altText ?? slide.caption ?? `${t.heroSlideWord} ${idx + 1}`}
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() =>
                    setFailedSlideIds((previous) => new Set(previous).add(slide.id))
                  }
                  aria-hidden={!isActive}
                  className={`absolute inset-x-0 top-0 h-[58svh] w-full object-cover object-[center_35%] transition-opacity duration-700 ease-out md:inset-0 md:h-full md:object-center ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              );
            })
          ) : (
            <div className="hero-glow absolute inset-0 bg-dark-surface" />
          )}
        </motion.div>

        <motion.div
          style={parallaxActive ? { y: scrimY } : undefined}
          className="motion-layer absolute inset-0"
          aria-hidden="true"
        >
          <div className="hero-grid absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/80 to-dark-surface/55 lg:bg-gradient-to-r lg:from-dark-surface lg:via-dark-surface/75 lg:to-dark-surface/20" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-dark-surface to-transparent" />
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-10 px-5 pt-24 pb-10 md:px-8 md:pt-28 md:pb-12">
        <div className="-mt-4 flex max-w-3xl flex-1 flex-col justify-center md:-mt-8">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-white/50" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-200">
              {t.heroEyebrow}
            </span>
          </div>

          <h1
            id="hero-heading"
            className="mt-5 font-display text-[clamp(2rem,8vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white text-balance md:text-[clamp(2.35rem,6vw,4.5rem)]"
          >
            {lang === "en" ? t.heroFallbackTitle : heroTitle || t.heroFallbackTitle}
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-7 text-zinc-200 md:text-[18px] md:leading-8">
            {lang === "en"
              ? t.heroFallbackDesc
              : heroDescription || t.heroFallbackDesc}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#katalog"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-[13px] font-semibold text-zinc-950 transition-colors duration-200 hover:bg-zinc-200 md:px-6 md:py-3.5 md:text-[14px]"
            >
              <span>{t.heroCtaCatalog}</span>
              <ArrowRightIcon className="h-4 w-4" />
            </a>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-3 text-[13px] font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white/10 md:px-6 md:py-3.5 md:text-[14px]"
              >
                <ChatIcon className="h-4 w-4" />
                <span>{t.heroCtaWa}</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-5 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {effectiveSlides.length > 1 ? (
              <span className="font-mono text-[12px] tabular-nums text-zinc-200">
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(effectiveSlides.length).padStart(2, "0")}
              </span>
            ) : currentSlide?.caption ? (
              <span className="text-[12px] text-zinc-200">
                {currentSlide.caption}
              </span>
            ) : null}
            {effectiveSlides.length > 1 && currentSlide?.caption ? (
              <p className="mt-1 max-w-md truncate text-[13px] text-zinc-300">
                {currentSlide.caption}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-5">
            {effectiveSlides.length > 1 ? (
              <div
                role="group"
                aria-label={t.heroSlidesLabel}
                className="flex items-center gap-1"
              >
                {effectiveSlides.map((slide, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      aria-current={active ? "true" : undefined}
                      aria-label={`${t.heroSlideWord} ${idx + 1}${slide.caption ? `: ${slide.caption}` : ""}`}
                      onClick={() => setActiveIndex(idx)}
                      className="group flex h-8 items-center px-1.5"
                    >
                      <span
                        className={`block h-1 rounded-full transition-all duration-300 ${
                          active
                            ? "w-8 bg-white"
                            : "w-3 bg-white/40 group-hover:bg-white/75"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}

          </div>
        </div>
      </div>
    </section>
  );
}
