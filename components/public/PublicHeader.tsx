"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import {
  CarIcon,
  ChatIcon,
  CloseIcon,
  GlobeIcon,
  MenuIcon,
} from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";

interface PublicHeaderProps {
  brandName: string;
  logoUrl: string | null;
  serviceArea: string | null;
  whatsappUrl: string | null;
}

export function PublicHeader({
  brandName,
  logoUrl,
  serviceArea,
  whatsappUrl,
}: PublicHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const { lang, setLang, t } = useLang();

  const navItems = [
    { href: "#beranda", label: t.navHome, desktop: true },
    { href: "#katalog", label: t.navVehicles, desktop: true },
    { href: "#promo", label: t.navPromo, desktop: true },
    { href: "#galeri", label: t.navGallery, desktop: true },
    { href: "#testimoni", label: t.navTestimonials, desktop: true },
    { href: "#faq", label: t.navQa, desktop: true },
    { href: "#kontak", label: t.navContact, desktop: false },
  ];

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant/80 bg-light-surface-container-lowest/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a
          href="#beranda"
          className="flex min-w-0 items-center gap-2.5 rounded"
          aria-label={`${brandName} — ${t.navHome}`}
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName}
              className="h-9 w-9 shrink-0 rounded-md border border-light-outline-variant bg-light-surface-container-lowest object-contain"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary">
              <CarIcon />
            </span>
          )}
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-headline text-[15px] font-semibold leading-tight text-light-on-surface">
              {brandName}
            </span>
            <span className="truncate text-[11px] leading-tight text-light-on-surface-variant">
              {serviceArea
                ? `Personal Sales • ${serviceArea}`
                : t.personalSalesLabel}
            </span>
          </span>
        </a>

        <nav
          aria-label={t.mainNavLabel}
          className="hidden items-center gap-5 lg:flex xl:gap-7"
        >
          {navItems
            .filter((item) => item.desktop)
            .map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-[13px] font-semibold text-light-on-surface-variant transition-colors duration-200 hover:text-light-on-surface"
              >
                {item.label}
              </a>
            ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "id" ? "en" : "id")}
            aria-label={
              lang === "id"
                ? "Switch language to English"
                : "Ubah bahasa ke Indonesia"
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[12px] font-semibold text-light-on-surface transition-colors duration-200 hover:bg-light-surface-container"
          >
            <GlobeIcon className="h-4 w-4 text-light-primary" />
            <span>{lang === "id" ? "ID" : "EN"}</span>
          </button>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center justify-center gap-2 whitespace-nowrap rounded-full bg-light-primary px-4 py-2 text-[13px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container sm:inline-flex"
            >
              <ChatIcon className="h-4 w-4" />
              <span>{t.navWa}</span>
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? t.menuClose : t.menuOpen}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-200 hover:bg-light-surface-container-low lg:hidden"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen ? (
          <motion.nav
            id="mobile-nav"
            aria-label={t.mobileNavLabel}
            initial={{ opacity: 0, y: prefersReduced ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReduced ? 0 : -8 }}
            transition={{
              duration: prefersReduced ? 0 : 0.2,
              ease: [0.2, 0, 0, 1],
            }}
            className="absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto border-y border-light-outline-variant bg-light-surface-container-lowest px-5 py-4 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.45)] lg:hidden"
          >
            <div className="flex flex-col">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-2 py-3 text-[15px] font-semibold text-light-on-surface-variant transition-colors duration-150 hover:bg-light-surface-container-low hover:text-light-on-surface"
                >
                  {item.label}
                </a>
              ))}
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-4 py-3 text-[14px] font-semibold text-light-on-primary"
                >
                  <ChatIcon className="h-4 w-4" />
                  <span>{t.navWa}</span>
                </a>
              ) : null}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
