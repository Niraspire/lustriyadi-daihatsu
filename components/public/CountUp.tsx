"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  value: number;
  className?: string;
  durationMs?: number;
}

const COUNT_EASE = [0.2, 0, 0, 1] as const;

export function CountUp({ value, className, durationMs = 1400 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number | null>(null);

  // Only switch to the animated value once Motion confirms animations are
  // allowed, so reduced-motion and SSR keep the final figure with no flash.
  const canAnimate = isInView && prefersReduced === false && value > 0;

  useEffect(() => {
    if (!isInView || prefersReduced !== false || value <= 0) return;

    const controls = animate(0, value, {
      duration: durationMs / 1000,
      ease: COUNT_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [isInView, prefersReduced, value, durationMs]);

  const finalLabel = value.toLocaleString("id-ID");
  const shownValue = canAnimate ? (display ?? 0) : value;

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{shownValue.toLocaleString("id-ID")}</span>
      <span className="sr-only">{finalLabel}</span>
    </span>
  );
}
