"use client";

import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle({ transparent = false }: { transparent?: boolean }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Aktifkan mode ${theme === "light" ? "gelap" : "terang"}`}
      aria-pressed={theme === "dark"}
      className={`inline-flex items-center justify-center rounded-full border px-3 py-2 text-[12px] font-semibold transition-colors duration-200 ${
        transparent
          ? "border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
          : "border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
      }`}
    >
      {theme === "light" ? "Gelap" : "Terang"}
    </button>
  );
}
