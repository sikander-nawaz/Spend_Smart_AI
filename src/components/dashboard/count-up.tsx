"use client";

import { useEffect, useRef } from "react";
import { formatPKR } from "@/lib/currency";

/** Counts up to the amount. The exact figure is rendered on the server and restored at the end. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      el.textContent = formatPKR(t === 1 ? value : Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = formatPKR(value);
    };
  }, [value]);

  return <span ref={ref}>{formatPKR(value)}</span>;
}
