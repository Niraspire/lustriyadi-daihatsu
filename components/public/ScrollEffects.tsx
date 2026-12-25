"use client";

import { animate, inView } from "motion/react";
import { useEffect } from "react";

const REVEAL_EASE = [0.2, 0, 0, 1] as const;

export function ScrollEffects() {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]")
    );

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const pending = new Set(elements);
    const stops: Array<() => void> = [];

    const reveal = (el: HTMLElement, animateIn: boolean) => {
      if (!pending.has(el)) return;
      pending.delete(el);

      if (!animateIn) {
        el.classList.add("is-visible");
        return;
      }

      const delay =
        (Number.parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0) /
        1000;

      const controls = animate(
        el,
        el.dataset.reveal === "fade"
          ? { opacity: [0, 1] }
          : { opacity: [0, 1], y: [28, 0] },
        {
          duration: 0.7,
          delay,
          ease: REVEAL_EASE,
          onComplete: () => el.classList.add("is-visible"),
        }
      );

      stops.push(() => controls.stop());
    };

    const revealLimit = () => window.innerHeight * 0.92;

    elements.forEach((el) => {
      if (el.getBoundingClientRect().top < revealLimit()) {
        reveal(el, true);
      } else {
        stops.push(
          inView(el, () => reveal(el, true), {
            amount: 0.08,
            margin: "0px 0px -6% 0px",
          })
        );
      }
    });

    // Fast scrolls, scrollbar jumps, or main-thread stalls during image loads
    // can move elements past the viewport between IntersectionObserver frames.
    // Sweep once per scroll frame so nothing stays hidden behind the viewport.
    let rafId = 0;
    const sweep = () => {
      rafId = 0;
      if (pending.size === 0) return;
      const limit = revealLimit();
      for (const el of Array.from(pending)) {
        const rect = el.getBoundingClientRect();
        if (rect.top >= limit) continue;
        // Elements already scrolled past are shown without animating.
        reveal(el, rect.bottom > 0);
      }
    };

    const scheduleSweep = () => {
      if (!rafId && pending.size > 0) {
        rafId = window.requestAnimationFrame(sweep);
      }
    };

    window.addEventListener("scroll", scheduleSweep, { passive: true });
    window.addEventListener("resize", scheduleSweep);
    scheduleSweep();

    return () => {
      window.removeEventListener("scroll", scheduleSweep);
      window.removeEventListener("resize", scheduleSweep);
      if (rafId) window.cancelAnimationFrame(rafId);
      stops.forEach((stop) => stop());
    };
  }, []);

  return null;
}
