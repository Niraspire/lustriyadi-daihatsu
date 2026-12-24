"use client";

import { useState } from "react";
import { CarIcon, ChatIcon, CloseIcon, GlobeIcon, MenuIcon } from "@/components/icons";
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
  const { lang, setLang, t } = useLang();

  const navItems = [
    { href: "#beranda", label: t.navHome },
    { href: "#katalog", label: t.navVehicles },
    { href: "#promo", label: t.navPromo },
    { href: "#galeri", label: t.navGallery },
    { href: "#tanya-saran", label: t.navQa },
    { href: "#tentang", label: t.navContact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#beranda" className="flex items-center gap-2.5 rounded min-w-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName}
              className="w-9 h-9 rounded object-contain border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
            />
          ) : (
            <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <CarIcon />
            </span>
          )}
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-[16px] font-semibold text-light-on-surface leading-tight truncate">
              {brandName}
            </span>
            <span className="text-[12px] text-light-on-surface-variant truncate">
              {serviceArea ? `Personal Sales • ${serviceArea}` : "Personal Sales Daihatsu • Purwokerto"}
            </span>
          </div>
        </a>

        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[14px] font-semibold text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150 whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === "id" ? "en" : "id")}
            aria-label={lang === "id" ? "Switch language to English" : "Ubah bahasa ke Indonesia"}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[12px] font-semibold hover:bg-light-surface-container transition-colors duration-150"
          >
            <GlobeIcon className="w-4 h-4 text-light-primary" />
            <span>{lang === "id" ? "ID / EN" : "EN / ID"}</span>
          </button>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
            >
              <ChatIcon className="w-4 h-4" />
              <span>{t.navWa}</span>
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Navigasi mobile"
          className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-4"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-[14px] font-semibold text-light-on-surface-variant hover:text-light-on-surface py-2"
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
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold mt-2"
              >
                <ChatIcon className="w-4 h-4" />
                <span>{t.navWa}</span>
              </a>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
