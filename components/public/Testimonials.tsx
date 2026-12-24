"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  QuoteIcon,
} from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import type { TestimonialItem } from "@/lib/types";
import { getInitials } from "@/lib/validation";

const CAROUSEL_THRESHOLD = 5;

interface TestimonialsProps {
  items: TestimonialItem[];
}

export function Testimonials({ items }: TestimonialsProps) {
  const { t } = useLang();
  const useCarousel = items.length >= CAROUSEL_THRESHOLD;

  return (
    <section
      id="testimoni"
      aria-labelledby="testimonials-heading"
      className="on-dark relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-dark-surface py-20 text-dark-on-surface md:py-24"
    >
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-5 md:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between" data-reveal>
          <div className="flex max-w-2xl flex-col gap-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              {t.testimonialsEyebrow}
            </span>
            <h2
              id="testimonials-heading"
              className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-white text-balance"
            >
              {t.testimonialsTitle}
            </h2>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center text-[14px] text-zinc-300">
            {t.testimonialsEmpty}
          </div>
        ) : useCarousel ? (
          <TestimonialCarousel items={items} />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <TestimonialCard key={item.id} item={item} revealDelay={idx * 60} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TestimonialCard({
  item,
  revealDelay,
}: {
  item: TestimonialItem;
  revealDelay?: number;
}) {
  return (
    <article
      data-reveal={revealDelay === undefined ? undefined : true}
      style={
        revealDelay === undefined
          ? undefined
          : ({ "--reveal-delay": `${Math.min(revealDelay, 300)}ms` } as CSSProperties)
      }
      className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:p-7"
    >
      <div className="flex flex-col gap-4">
        <QuoteIcon className="h-5 w-5 text-zinc-400" />
        <p className="text-[15px] leading-7 text-zinc-100">
          &ldquo;{item.content}&rdquo;
        </p>
      </div>
      <header className="flex items-center gap-3 border-t border-white/10 pt-5">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-semibold text-zinc-950"
          aria-hidden="true"
        >
          {getInitials(item.customerName)}
        </span>
        <h3 className="text-[14px] font-semibold text-white">
          {item.customerName}
        </h3>
      </header>
    </article>
  );
}

function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const { t } = useLang();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const step = getStep(track);
        if (step <= 0) return;
        const nextIndex = Math.max(
          0,
          Math.min(items.length - 1, Math.round(track.scrollLeft / step))
        );
        setActiveIndex(nextIndex);
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [items.length]);

  const autoActive = !prefersReduced && !userPaused;

  const scrollByStep = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";

    if (direction > 0 && track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior });
      return;
    }
    if (direction < 0 && track.scrollLeft <= 8) {
      track.scrollTo({ left: maxScroll, behavior });
      return;
    }
    track.scrollBy({ left: direction * getStep(track), behavior });
  };

  useEffect(() => {
    if (!autoActive || interactionPaused) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      const behavior: ScrollBehavior = "smooth";
      if (track.scrollLeft >= maxScroll - 8) {
        track.scrollTo({ left: 0, behavior });
      } else {
        track.scrollBy({ left: getStep(track), behavior });
      }
    }, 4500);

    return () => window.clearInterval(timer);
  }, [autoActive, interactionPaused, activeIndex]);

  const jumpTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: index * getStep(track),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t.testimonialCarouselLabel}
      className="flex flex-col gap-5"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setInteractionPaused(false);
        }
      }}
      onPointerDown={() => setInteractionPaused(true)}
      onPointerUp={() => setInteractionPaused(false)}
      onPointerCancel={() => setInteractionPaused(false)}
    >
      <div
        ref={trackRef}
        tabIndex={0}
        aria-label={`${t.testimonialCarouselLabel} — ${t.testimonialSlide} ${activeIndex + 1} ${t.testimonialOf} ${items.length}`}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            scrollByStep(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            scrollByStep(-1);
          }
        }}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-1"
      >
        {items.map((item, idx) => (
          <div
            key={item.id}
            data-testimonial-card
            role="group"
            aria-roledescription="slide"
            aria-label={`${t.testimonialSlide} ${idx + 1} ${t.testimonialOf} ${items.length}`}
            className="w-[86%] shrink-0 snap-start sm:w-[58%] lg:w-[calc((100%-3rem)/3)]"
          >
            <TestimonialCard item={item} />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(idx)}
              aria-label={`${t.testimonialSlide} ${idx + 1}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              className="flex h-6 items-center px-0.5"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-6 bg-white"
                    : "w-1.5 bg-white/30 hover:bg-white/60"
                }`}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-1 font-mono text-[12px] tabular-nums text-zinc-300">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label={t.testimonialPrev}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors duration-200 hover:bg-white/10"
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label={t.testimonialNext}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors duration-200 hover:bg-white/10"
          >
            <ChevronRightIcon />
          </button>
          {!prefersReduced ? (
            <button
              type="button"
              onClick={() => setUserPaused((prev) => !prev)}
              aria-label={autoActive ? t.testimonialPause : t.testimonialPlay}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors duration-200 hover:bg-white/10"
            >
              {autoActive ? (
                <PauseIcon className="h-4 w-4" />
              ) : (
                <PlayIcon className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function getStep(track: HTMLElement): number {
  const firstCard = track.querySelector<HTMLElement>("[data-testimonial-card]");
  if (!firstCard) return track.clientWidth * 0.85;
  const styles = window.getComputedStyle(track);
  const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
  return firstCard.getBoundingClientRect().width + gap;
}
