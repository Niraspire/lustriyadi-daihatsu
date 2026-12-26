"use client";

import { useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import { QuoteIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import type { TestimonialItem } from "@/lib/types";
import { getInitials } from "@/lib/validation";

interface TestimonialsProps {
  items: TestimonialItem[];
}

export function Testimonials({ items }: TestimonialsProps) {
  const { t } = useLang();
  const prefersReduced = useReducedMotion();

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
        ) : prefersReduced ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <TestimonialCard key={item.id} item={item} revealDelay={idx * 60} />
            ))}
          </div>
        ) : (
          <TestimonialMarquee items={items} label={t.testimonialCarouselLabel} />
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
        {item.rating ? (
          <div
            aria-label={`Rating ${item.rating} dari 5 bintang`}
            className="text-[16px] tracking-[0.08em] text-amber-400"
          >
            {"★".repeat(item.rating)}
            <span className="text-white/30">{"★".repeat(5 - item.rating)}</span>
          </div>
        ) : null}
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

function TestimonialMarquee({
  items,
  label,
}: {
  items: TestimonialItem[];
  label: string;
}) {
  const loopItems =
    items.length < 3 ? [...items, ...items, ...items].slice(0, 3) : items;

  const renderItems = (isDuplicate: boolean) =>
    loopItems.map((item, idx) => (
      <div
        key={`${isDuplicate ? "duplicate" : "original"}-${item.id}-${idx}`}
        aria-hidden={isDuplicate || undefined}
        className="w-[86vw] shrink-0 sm:w-[58vw] lg:w-[calc((min(100vw,80rem)-7.75rem)/3)]"
      >
        <TestimonialCard item={item} />
      </div>
    ));

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="gallery-marquee-root overflow-hidden"
    >
      <div className="gallery-track-left flex w-max items-stretch">
        <div className="flex shrink-0 items-stretch gap-5 pr-5">
          {renderItems(false)}
        </div>
        <div
          className="flex shrink-0 items-stretch gap-5 pr-5"
          aria-hidden="true"
        >
          {renderItems(true)}
        </div>
      </div>
    </div>
  );
}
