"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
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
  transparentOnTop?: boolean;
}

export function PublicHeader({
  brandName,
  logoUrl,
  serviceArea,
  whatsappUrl,
  transparentOnTop = false,
}: PublicHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReduced = useReducedMotion();
  const { lang, setLang, t } = useLang();

  useEffect(() => {
    if (!transparentOnTop) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparentOnTop]);

  const isTransparent = transparentOnTop && !scrolled && !menuOpen;
  const displayArea =
    lang === "en" ? t.serviceAreaText : serviceArea || t.serviceAreaText;

  const scrollHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMenuOpen(false);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#beranda`,
    );
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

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
    <header
      className={`${
        transparentOnTop ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-40 transition-colors duration-300 ${
        isTransparent
          ? "border-b border-transparent bg-gradient-to-b from-black/55 to-transparent text-white"
          : "border-b border-light-outline-variant/80 bg-light-surface-container-lowest/95 text-light-on-surface backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a
          href="#beranda"
          onClick={scrollHome}
          className="flex min-w-0 items-center gap-2.5 rounded"
          aria-label={`${brandName} — ${t.navHome}`}
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName}
              className="h-9 w-9 shrink-0 object-contain"
            />
          ) : (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                isTransparent
                  ? "bg-white text-zinc-950"
                  : "bg-light-primary text-light-on-primary"
              }`}
            >
              <CarIcon />
            </span>
          )}
          <span className="flex min-w-0 flex-col">
            <span
              className={`truncate font-headline text-[15px] font-semibold leading-tight ${
                isTransparent ? "text-white" : "text-light-on-surface"
              }`}
            >
              {brandName}
            </span>
            <span
              className={`truncate text-[11px] leading-tight ${
                isTransparent ? "text-zinc-200" : "text-light-on-surface-variant"
              }`}
            >
              {displayArea
                ? `Personal Sales • ${displayArea}`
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
                onClick={item.href === "#beranda" ? scrollHome : undefined}
                className={`whitespace-nowrap text-[13px] font-semibold transition-colors duration-200 ${
                  isTransparent
                    ? "text-zinc-200 hover:text-white"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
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
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[12px] font-semibold transition-colors duration-200 ${
              isTransparent
                ? "border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                : "border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
            }`}
          >
            <GlobeIcon
              className={`h-4 w-4 ${
                isTransparent ? "text-white" : "text-light-primary"
              }`}
            />
            <span>{lang === "id" ? "ID" : "EN"}</span>
          </button>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-200 sm:inline-flex ${
                isTransparent
                  ? "bg-white text-zinc-950 hover:bg-zinc-200"
                  : "bg-light-primary text-light-on-primary hover:bg-light-primary-container"
              }`}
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
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-200 lg:hidden ${
              isTransparent
                ? "border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
            }`}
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
                  onClick={
                    item.href === "#beranda"
                      ? scrollHome
                      : () => setMenuOpen(false)
                  }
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
