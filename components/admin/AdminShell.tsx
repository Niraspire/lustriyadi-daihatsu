"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { logoutAction } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  BarChartIcon,
  CarIcon,
  CarouselIcon,
  CloseIcon,
  ExternalIcon,
  ImageIcon,
  InboxIcon,
  LogoutIcon,
  MegaphoneIcon,
  MenuIcon,
  QuoteIcon,
  UsersIcon,
} from "@/components/icons";

interface AdminShellProps {
  username: string;
  role: "admin" | "superadmin";
  unreadSuggestions: number;
  children: ReactNode;
}

type NavItem = {
  href: string;
  label: string;
  icon: "chart" | "inbox" | "carousel" | "car" | "promo" | "gallery" | "quote" | "users";
  superadminOnly?: boolean;
};

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/admin", label: "Ringkasan & Grafik", icon: "chart" },
  { href: "/admin/saran", label: "Saran & Masukan", icon: "inbox" },
  { href: "/admin/hero", label: "Hero Slide Show", icon: "carousel" },
  { href: "/admin/catalog", label: "Katalog Kendaraan", icon: "car" },
  { href: "/admin/promo", label: "Promo & Poster", icon: "promo" },
  { href: "/admin/gallery", label: "Galeri Foto", icon: "gallery" },
  { href: "/admin/testimonials", label: "Ulasan pelanggan", icon: "quote" },
  { href: "/admin/admins", label: "Manajemen Admin", icon: "users", superadminOnly: true },
];

function NavIcon({ name }: { name: (typeof NAV_ITEMS)[number]["icon"] }) {
  switch (name) {
    case "chart":
      return <BarChartIcon className="w-4 h-4 shrink-0" />;
    case "inbox":
      return <InboxIcon className="w-4 h-4 shrink-0" />;
    case "carousel":
      return <CarouselIcon className="w-4 h-4 shrink-0" />;
    case "car":
      return <CarIcon className="w-4 h-4 shrink-0" />;
    case "promo":
      return <MegaphoneIcon className="w-4 h-4 shrink-0" />;
    case "gallery":
      return <ImageIcon className="w-4 h-4 shrink-0" />;
    case "quote":
      return <QuoteIcon className="w-4 h-4 shrink-0" />;
    case "users":
      return <UsersIcon className="w-4 h-4 shrink-0" />;
  }
}

export function AdminShell({
  username,
  role,
  unreadSuggestions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.superadminOnly || role === "superadmin"
  );

  const currentItem =
    visibleNavItems.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface">
      <aside className="w-full lg:w-64 bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant shrink-0 flex flex-col justify-between">
        <div>
          <div className="h-16 px-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
            <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <CarIcon className="w-4 h-4" />
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-[15px] font-semibold text-light-on-surface leading-tight truncate">
                  Panel Admin
                </span>
                <span className="text-[12px] text-light-on-surface-variant truncate">
                  Daihatsu Purwokerto
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setNavOpen((prev) => !prev)}
              aria-label={navOpen ? "Tutup menu admin" : "Buka menu admin"}
              aria-expanded={navOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface"
            >
              {navOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>

          <nav
            aria-label="Navigasi admin"
            className={`${navOpen ? "flex" : "hidden"} lg:flex flex-col gap-1 p-3`}
          >
            {visibleNavItems.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setNavOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded text-[14px] font-semibold transition-colors duration-150 ${
                    active
                      ? "bg-light-primary text-light-on-primary"
                      : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <NavIcon name={item.icon} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.href === "/admin/saran" && unreadSuggestions > 0 ? (
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono text-[11px] tabular-nums ${
                        active
                          ? "bg-light-on-primary/20 text-light-on-primary"
                          : "bg-light-secondary-container text-light-on-secondary-container"
                      }`}
                    >
                      {unreadSuggestions}
                    </span>
                  ) : null}
                </Link>
              );
            })}

            <div className="lg:hidden pt-3 mt-2 border-t border-light-outline-variant flex flex-col gap-2">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[13px] font-semibold"
              >
                <ExternalIcon className="w-4 h-4" />
                <span>Lihat website publik</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-outline-variant text-light-error text-[13px] font-semibold"
                >
                  <LogoutIcon className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </form>
            </div>
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 p-3 border-t border-light-outline-variant">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[13px] font-semibold hover:bg-light-surface-container transition-colors duration-150"
          >
            <ExternalIcon className="w-4 h-4" />
            <span>Lihat website publik</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-[13px] font-semibold hover:text-light-error hover:bg-light-surface-container-low transition-colors duration-150"
            >
              <LogoutIcon className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 md:px-8 flex items-center justify-between gap-4">
          <h1 className="font-headline text-[18px] md:text-[20px] font-semibold text-light-on-surface truncate">
            {currentItem.label}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <span className="text-[12px] font-semibold text-light-on-surface-variant">
              {username}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
}
