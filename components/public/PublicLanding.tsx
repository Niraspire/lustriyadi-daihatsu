"use client";

import { MotionConfig } from "motion/react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useCallback, useState } from "react";
import {
  ArrowRightIcon,
  CarIcon,
  ChatIcon,
  CheckCircleIcon,
  ExternalIcon,
  EyeIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  TikTokIcon,
  YoutubeIcon,
} from "@/components/icons";
import { CountUp } from "@/components/public/CountUp";
import { FaqAndSuggestion } from "@/components/public/FaqAndSuggestion";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { HeroSlideshow } from "@/components/public/HeroSlideshow";
import { LanguageProvider, useLang } from "@/components/public/LanguageContext";
import { PublicHeader } from "@/components/public/PublicHeader";
import { ScrollEffects } from "@/components/public/ScrollEffects";
import { Testimonials } from "@/components/public/Testimonials";
import { VisitTracker } from "@/components/public/VisitTracker";
import { VehicleDetailModal } from "@/components/public/VehicleDetailModal";
import { VehicleImageSlider } from "@/components/public/VehicleImageSlider";
import { SOCIAL_VIDEOS } from "@/lib/social-videos";
import type {
  GalleryItem,
  HeroSlideItem,
  MonthlySaleItem,
  PromotionItem,
  SiteSettings,
  TestimonialItem,
  VehicleItem,
  VisitStats,
} from "@/lib/types";
import {
  buildSocialEmbedUrl,
  buildWhatsappUrl,
  formatIndonesianDate,
  formatMonthLabel,
  getStartingOtrPrice,
  getVehicleImages,
  getInitials,
  isSafeMediaUrl,
  isValidHttpsUrl,
} from "@/lib/validation";

const googleMapsEmbedUrl =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3956.2501063723516!2d109.25676592476188!3d-7.437554342573148!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e655dd6c1d79875%3A0x3ae9f13db774ca57!2sArmada%20International%20Motor%20Daihatsu%20Purwokerto!5e0!3m2!1sen!2sid!4v1798159411020!5m2!1sen!2sid";

interface PublicLandingProps {
  configured: boolean;
  error: boolean;
  settings: SiteSettings;
  heroSlides: HeroSlideItem[];
  vehicles: VehicleItem[];
  promotions: PromotionItem[];
  galleryItems: GalleryItem[];
  testimonials: TestimonialItem[];
  visits: VisitStats;
  unitsSoldTotal: number;
  monthlySales: MonthlySaleItem[];
}

function revealStyle(delayMs: number): CSSProperties {
  return { "--reveal-delay": `${delayMs}ms` } as CSSProperties;
}

function PublicLandingInner({
  configured,
  error,
  settings,
  heroSlides,
  vehicles,
  promotions,
  galleryItems,
  testimonials,
  visits,
  unitsSoldTotal,
  monthlySales,
}: PublicLandingProps) {
  const { lang, t } = useLang();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleItem | null>(null);
  const closeVehicleDetail = useCallback(() => setSelectedVehicle(null), []);

  const brandName = settings.salesName || "Daihatsu Purwokerto";
  const baseWaMessage =
    settings.whatsappMessage ||
    "Halo, saya ingin konsultasi pilihan unit Daihatsu area Purwokerto.";
  const mainWaUrl = buildWhatsappUrl(settings.whatsappNumber, baseWaMessage);
  const priceListUrl =
    buildWhatsappUrl(
      settings.whatsappNumber,
      "Halo, boleh minta daftar harga OTR terbaru?"
    ) ?? mainWaUrl;

  const spotlightVehicles = vehicles.length >= 2 ? vehicles.slice(0, 2) : vehicles;
  const compactVehicles = vehicles.length > 2 ? vehicles.slice(2, 5) : [];

  const socialVideos = SOCIAL_VIDEOS.map((item) => ({
    ...item,
    embedUrl: buildSocialEmbedUrl(item.platform, item.permalink),
  })).filter((item) => isSafeMediaUrl(item.permalink));

  const socialLinks = [
    { label: "Instagram", href: settings.instagramUrl, Icon: InstagramIcon },
    { label: "Facebook", href: settings.facebookUrl, Icon: FacebookIcon },
    { label: "YouTube", href: settings.youtubeUrl, Icon: YoutubeIcon },
    { label: "TikTok", href: settings.tiktokUrl, Icon: TikTokIcon },
  ].filter(
    (
      item,
    ): item is {
      label: string;
      href: string;
      Icon:
        | typeof InstagramIcon
        | typeof FacebookIcon
        | typeof YoutubeIcon
        | typeof TikTokIcon;
    } =>
      Boolean(item.href && isValidHttpsUrl(item.href))
  );

  const footerContact: { label: string; value: string; href?: string }[] = [];
  if (settings.whatsappNumber) {
    footerContact.push({
      label: t.footerWhatsappLabel,
      value: settings.whatsappNumber,
      href: mainWaUrl ?? undefined,
    });
  }
  if (settings.salesEmail) {
    footerContact.push({
      label: t.footerEmailLabel,
      value: settings.salesEmail,
      href: `mailto:${settings.salesEmail}`,
    });
  }
  if (settings.serviceArea) {
    footerContact.push({
      label: t.footerAreaLabel,
      value: lang === "en" ? t.serviceAreaText : settings.serviceArea,
    });
  }

  const hasRealStats =
    visits.today > 0 || visits.thisMonth > 0 || unitsSoldTotal > 0;
  const maxMonthlyUnits = Math.max(1, ...monthlySales.map((m) => m.unitsSold));

  const renderVehicleCard = (
    vehicle: VehicleItem,
    idx: number,
    compact: boolean
  ) => {
    const displayPrice = getStartingOtrPrice(vehicle).formatted || t.askPrice;
    const waUrl = buildWhatsappUrl(
      settings.whatsappNumber,
      compact
        ? `Halo, saya ingin bertanya tentang ${vehicle.name}.`
        : `Halo, saya tertarik dengan unit ${vehicle.name}. Mohon informasi lebih lanjut.`
    );

    return (
      <article
        key={vehicle.id}
        data-reveal
        style={revealStyle(Math.min(idx, 4) * 70)}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest transition-shadow duration-300 hover:shadow-[0_28px_60px_-38px_rgba(0,0,0,0.4)]"
      >
        <div
          className={`relative w-full overflow-hidden bg-light-surface-container-low ${
            compact ? "aspect-[16/10]" : "aspect-[16/9]"
          }`}
        >
          <VehicleImageSlider
            vehicleName={vehicle.name}
            images={getVehicleImages(vehicle)}
            videoCount={vehicle.videos?.length ?? 0}
            onOpenDetail={() => setSelectedVehicle(vehicle)}
            aspectClassName={compact ? "aspect-[16/10]" : "aspect-[16/9]"}
            badges={
              <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                {vehicle.category ? (
                  <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-zinc-900 backdrop-blur-sm">
                    {vehicle.category}
                  </span>
                ) : (
                  <span />
                )}
                {vehicle.soldCount > 0 ? (
                  <span className="inline-flex items-center rounded-full bg-zinc-950/80 px-3 py-1 font-mono text-[11px] tabular-nums text-white backdrop-blur-sm">
                    {vehicle.soldCount.toLocaleString("id-ID")}{" "}
                    {t.catalogSoldLabel}
                  </span>
                ) : null}
              </div>
            }
          />
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h3
              className={`font-headline font-semibold leading-tight text-light-on-surface ${
                compact ? "text-[20px]" : "text-[24px]"
              }`}
            >
              {vehicle.name}
            </h3>
            <span className="shrink-0 font-mono text-[13px] font-medium tabular-nums text-light-primary">
              {displayPrice}
            </span>
          </div>

          {vehicle.description ? (
            <p className="line-clamp-3 text-[14px] leading-6 text-light-on-surface-variant">
              {vehicle.description}
            </p>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant pt-4">
            <span className="text-[12px] text-light-on-surface-variant">
              {vehicle.variant || t.catalogVariantFallback}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedVehicle(vehicle)}
                className="rounded-full border border-light-outline-variant px-3 py-2 text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
              >
                Detail
              </button>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-light-primary px-4 py-2 text-[13px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container"
                >
                  <ChatIcon className="h-4 w-4" />
                  <span>{t.askUnit}</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-light-surface">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-light-primary focus:px-5 focus:py-3 focus:text-[14px] focus:font-semibold focus:text-light-on-primary"
      >
        {t.skipToContent}
      </a>

      <ScrollEffects />
      <VisitTracker />

      <PublicHeader
        brandName={brandName}
        logoUrl={settings.logoUrl}
        serviceArea={settings.serviceArea}
        whatsappUrl={mainWaUrl}
        transparentOnTop
      />

      <main id="konten" className="flex-1">
        {!configured || error ? (
          <div
            role="status"
            className="border-b border-light-outline-variant bg-light-surface-container-low px-5 py-2.5 text-center text-[13px] text-light-on-surface-variant"
          >
            {!configured
              ? "Database belum dikonfigurasi. Lengkapi environment variables Neon untuk menampilkan konten dari Admin Dashboard."
              : "Sebagian konten sementara belum dapat dimuat dari database."}
          </div>
        ) : null}

        {/* 1. Hero banner slideshow (full-screen sticky base for scroll storytelling layering) */}
        <div className="md:sticky md:top-0 md:z-0">
          <HeroSlideshow
            slides={heroSlides}
            heroTitle={settings.heroTitle}
            heroDescription={settings.heroDescription}
            heroImageUrl={settings.heroImageUrl}
            whatsappUrl={mainWaUrl}
          />
        </div>

        {/* 2. Profil sales (rises and stacks over hero on desktop scroll) */}
        <section
          id="tentang"
          aria-labelledby="profile-heading"
          className="relative z-10 scroll-mt-20 rounded-t-3xl border-t border-light-outline-variant bg-light-surface-container-lowest py-16 shadow-[0_-24px_60px_-24px_rgba(0,0,0,0.35)] md:py-24"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 md:px-8">
            <div
              data-reveal
              className="on-dark relative overflow-hidden rounded-2xl bg-dark-surface p-7 text-dark-on-surface md:p-10"
            >
              <div
                className="hero-grid pointer-events-none absolute inset-0 opacity-60"
                aria-hidden="true"
              />
              <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="flex flex-col gap-5 lg:col-span-7">
                  <div className="flex items-center gap-4">
                    {settings.profileImageUrl ? (
                      <img
                        src={settings.profileImageUrl}
                        alt={brandName}
                        loading="lazy"
                        decoding="async"
                        className="h-20 w-20 shrink-0 rounded-full border border-white/15 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white font-headline text-[22px] font-semibold text-zinc-950">
                        {getInitials(brandName)}
                      </div>
                    )}
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                        {t.profileEyebrow}
                      </span>
                      <h2
                        id="profile-heading"
                        className="break-words font-headline text-[26px] font-semibold leading-tight text-white md:text-[32px]"
                      >
                        {brandName}
                      </h2>
                      {settings.serviceArea ? (
                        <span className="text-[13px] text-zinc-300">
                          {lang === "en" ? t.serviceAreaText : settings.serviceArea}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <p className="max-w-2xl text-[15px] leading-7 text-zinc-200">
                    {lang === "en"
                      ? t.profileBio
                      : settings.salesBio || t.profileEmptyBio}
                  </p>

                  {mainWaUrl ? (
                    <a
                      href={mainWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-zinc-950 transition-colors duration-200 hover:bg-zinc-200"
                    >
                      <ChatIcon className="h-4 w-4" />
                      <span>{t.ctaBandBtn}</span>
                    </a>
                  ) : null}
                  <VehicleDetailModal
                    key={selectedVehicle?.id ?? "closed"}
                    vehicle={selectedVehicle}
                    whatsappNumber={settings.whatsappNumber}
                    onClose={closeVehicleDetail}
                  />
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-5 text-[14px] lg:col-span-5">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                    {t.profileContactTitle}
                  </span>
                  {settings.whatsappNumber ? (
                    <div className="flex items-center gap-2.5 text-white">
                      <PhoneIcon className="h-4 w-4 shrink-0 text-zinc-400" />
                      {mainWaUrl ? (
                        <a
                          href={mainWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono tabular-nums hover:underline"
                        >
                          {settings.whatsappNumber}
                        </a>
                      ) : (
                        <span className="font-mono tabular-nums">
                          {settings.whatsappNumber}
                        </span>
                      )}
                    </div>
                  ) : null}
                  {settings.salesEmail ? (
                    <div className="flex items-center gap-2.5 text-white">
                      <MailIcon className="h-4 w-4 shrink-0 text-zinc-400" />
                      <a
                        href={`mailto:${settings.salesEmail}`}
                        className="break-all hover:underline"
                      >
                        {settings.salesEmail}
                      </a>
                    </div>
                  ) : null}
                  {settings.serviceArea ? (
                    <div className="flex items-center gap-2.5 text-white">
                      <MapPinIcon className="h-4 w-4 shrink-0 text-zinc-400" />
                      <span>
                        {lang === "en" ? t.serviceAreaText : settings.serviceArea}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {hasRealStats ? (
              <dl className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div
                  data-reveal
                  className="rounded-2xl border border-light-outline-variant bg-light-surface p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <dt className="text-[12px] font-semibold text-light-on-surface-variant">
                        {t.statToday}
                      </dt>
                      <dd className="mt-3 font-display text-[34px] font-bold leading-none tracking-[-0.02em] tabular-nums text-light-on-surface">
                        <CountUp value={visits.today} />
                      </dd>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary">
                      <EyeIcon />
                    </span>
                  </div>
                </div>

                <div
                  data-reveal
                  style={revealStyle(70)}
                  className="rounded-2xl border border-light-outline-variant bg-light-surface p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <dt className="text-[12px] font-semibold text-light-on-surface-variant">
                        {t.statMonth}
                      </dt>
                      <dd className="mt-3 font-display text-[34px] font-bold leading-none tracking-[-0.02em] tabular-nums text-light-on-surface">
                        <CountUp value={visits.thisMonth} />
                      </dd>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary">
                      <EyeIcon />
                    </span>
                  </div>
                </div>

                <div
                  data-reveal
                  style={revealStyle(140)}
                  className="rounded-2xl bg-light-primary p-6 text-light-on-primary"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <dt className="text-[12px] font-semibold text-zinc-300">
                        {t.statSold}
                      </dt>
                      <dd className="mt-3 font-display text-[34px] font-bold leading-none tracking-[-0.02em] tabular-nums">
                        <CountUp value={unitsSoldTotal} />
                      </dd>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950">
                      <CheckCircleIcon />
                    </span>
                  </div>
                </div>
              </dl>
            ) : null}

            {monthlySales.length > 0 ? (
              <div
                data-reveal
                className="flex flex-col gap-5 rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-6 md:p-7"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
                    {t.monthlySalesEyebrow}
                  </span>
                  <h3 className="font-headline text-[20px] font-semibold text-light-on-surface">
                    {t.monthlySalesTitle}
                  </h3>
                </div>
                <div className="flex items-end gap-3" aria-label={t.monthlySalesTitle}>
                  {monthlySales.map((item) => {
                    const heightPct = Math.max(
                      6,
                      Math.round((item.unitsSold / maxMonthlyUnits) * 100)
                    );
                    return (
                      <div
                        key={item.saleMonth}
                        className="flex min-w-0 flex-1 flex-col items-center gap-2"
                      >
                        <span className="font-mono text-[11px] tabular-nums text-light-on-surface">
                          {item.unitsSold.toLocaleString("id-ID")}
                        </span>
                        <div className="flex h-24 w-full items-end">
                          <div
                            className="w-full rounded-t-md bg-light-primary"
                            style={{ height: `${heightPct}%` }}
                            title={`${formatMonthLabel(item.saleMonth)} ${item.saleMonth.slice(0, 4)}: ${item.unitsSold.toLocaleString("id-ID")} ${t.monthlySalesUnit}`}
                          />
                        </div>
                        <span className="w-full truncate text-center text-[11px] text-light-on-surface-variant">
                          {formatMonthLabel(item.saleMonth)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* 3. Mobil unggulan / Top 5 */}
        <section
          id="katalog"
          aria-labelledby="catalog-heading"
          className="relative z-10 scroll-mt-20 border-t border-light-outline-variant bg-light-surface py-20 md:py-24"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 md:px-8">
            <div
              className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
              data-reveal
            >
              <div className="flex max-w-2xl flex-col gap-3">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
                  {t.catalogEyebrow}
                </span>
                <h2
                  id="catalog-heading"
                  className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-light-on-surface text-balance"
                >
                  {t.catalogTitle}
                </h2>
                <p className="text-[15px] leading-7 text-light-on-surface-variant">
                  {t.catalogDesc}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
                <Link
                  href="/katalog"
                  className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-[13px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container"
                >
                  <span>
                    {lang === "en" ? "View Full Catalog" : "Lihat Semua Katalog"}
                  </span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                {priceListUrl ? (
                  <a
                    href={priceListUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 text-[13px] font-semibold text-light-primary transition-colors duration-200 hover:bg-light-surface-container-low"
                  >
                    <span>{t.catalogPriceList}</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </div>

            {vehicles.length === 0 ? (
              <div
                data-reveal
                className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-12 text-center"
              >
                <CarIcon className="h-7 w-7 text-light-outline" />
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  {t.catalogEmptyTitle}
                </h3>
                <p className="max-w-md text-[14px] leading-6 text-light-on-surface-variant">
                  {t.catalogEmptyDesc}
                </p>
                {mainWaUrl ? (
                  <a
                    href={mainWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-[13px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container"
                  >
                    <ChatIcon className="h-4 w-4" />
                    <span>{t.ctaBandBtn}</span>
                  </a>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {spotlightVehicles.map((vehicle, idx) =>
                    renderVehicleCard(vehicle, idx, false)
                  )}
                </div>

                {compactVehicles.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {compactVehicles.map((vehicle, idx) =>
                      renderVehicleCard(vehicle, idx + 2, true)
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </section>

        {/* 4. Promosi */}
        <section
          id="promo"
          aria-labelledby="promo-heading"
          className="relative z-10 scroll-mt-20 border-y border-light-outline-variant bg-light-surface-container-low py-20 md:py-24"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 md:px-8">
            <div className="flex max-w-2xl flex-col gap-3" data-reveal>
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
                {t.promoEyebrow}
              </span>
              <h2
                id="promo-heading"
                className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-light-on-surface text-balance"
              >
                {promotions.length === 0 ? t.promoEmptyTitle : t.promoTitle}
              </h2>
              {promotions.length === 0 ? (
                <p className="text-[15px] leading-7 text-light-on-surface-variant">
                  {t.promoEmptyDesc}
                </p>
              ) : null}
            </div>

            {promotions.length > 0 ? (
              <div className="flex flex-col gap-6">
                {promotions.map((promo, idx) => {
                  const waUrl = buildWhatsappUrl(
                    settings.whatsappNumber,
                    `Halo, saya ingin menanyakan detail promo: ${promo.title}.`
                  );
                  const dateLabel =
                    promo.startsAt && promo.endsAt
                      ? `${formatIndonesianDate(promo.startsAt)} – ${formatIndonesianDate(promo.endsAt)}`
                      : promo.endsAt
                        ? `Berlaku s.d. ${formatIndonesianDate(promo.endsAt)}`
                        : promo.startsAt
                          ? `Mulai ${formatIndonesianDate(promo.startsAt)}`
                          : null;

                  return (
                    <article
                      key={promo.id}
                      data-reveal
                      style={revealStyle(Math.min(idx, 3) * 60)}
                      className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest lg:grid-cols-12"
                    >
                      <div className="min-h-[240px] bg-light-surface-container lg:col-span-6">
                        {promo.posterUrl ? (
                          <img
                            src={promo.posterUrl}
                            alt={promo.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full min-h-[240px] items-center justify-center px-6 text-center text-[13px] text-light-on-surface-variant">
                            {t.promoPosterMissing}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col justify-between gap-6 p-6 md:p-8 lg:col-span-6">
                        <div className="flex flex-col gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center rounded-full bg-light-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-light-on-primary">
                              {t.promoEyebrow}
                            </span>
                            {dateLabel ? (
                              <span className="font-mono text-[12px] tabular-nums text-light-on-surface-variant">
                                {dateLabel}
                              </span>
                            ) : null}
                          </div>

                          <h3 className="font-headline text-[24px] font-bold leading-tight tracking-[-0.01em] text-light-on-surface">
                            {promo.title}
                          </h3>

                          {promo.description ? (
                            <p className="text-[14px] leading-7 text-light-on-surface-variant">
                              {promo.description}
                            </p>
                          ) : null}

                          {promo.vehicleNames &&
                          promo.vehicleNames.length > 0 &&
                          !promo.appliesToAllVehicles ? (
                            <p className="text-[12px] text-light-on-surface-variant">
                              <span className="font-semibold text-light-on-surface">
                                {t.promoForVehicles}:
                              </span>{" "}
                              {promo.vehicleNames.join(", ")}
                            </p>
                          ) : promo.appliesToAllVehicles ? (
                            <p className="text-[12px] text-light-on-surface-variant">
                              {t.promoAllVehicles}
                            </p>
                          ) : null}

                          {promo.serviceArea || promo.terms ? (
                            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
                              <span className="text-[12px] font-semibold text-light-on-surface">
                                {t.promoTerms}
                              </span>
                              {promo.serviceArea ? (
                                <p className="mt-1 text-[13px] leading-6 text-light-on-surface-variant">
                                  {promo.serviceArea}
                                </p>
                              ) : null}
                              {promo.terms ? (
                                <p className="mt-1 whitespace-pre-line text-[13px] leading-6 text-light-on-surface-variant">
                                  {promo.terms}
                                </p>
                              ) : null}
                            </div>
                          ) : null}
                        </div>

                        {waUrl ? (
                          <div>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-[14px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container"
                            >
                              <ChatIcon className="h-4 w-4" />
                              <span>{t.promoCta}</span>
                            </a>
                          </div>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}
          </div>
        </section>

        {/* 5. Testimoni (Customer Experience) */}
        <div className="relative z-10">
          <Testimonials items={testimonials} />
        </div>

        {/* 6. Gallery — dark single-row marquee (below Customer Experience) */}
        {galleryItems.length > 0 ? (
          <section
            id="galeri"
            aria-labelledby="gallery-heading"
            className="on-dark relative z-10 scroll-mt-16 overflow-hidden border-t border-white/10 bg-dark-surface py-12 text-dark-on-surface md:py-16"
          >
            <div className="mx-auto mb-7 flex max-w-2xl flex-col items-center gap-2 px-5 text-center md:px-8" data-reveal>
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                {t.galleryEyebrow}
              </span>
              <h2
                id="gallery-heading"
                className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-white text-balance"
              >
                {t.galleryTitle}
              </h2>
            </div>

            <GalleryGrid items={galleryItems} />
          </section>
        ) : null}

        {socialVideos.length > 0 ? (
          <section
            id="video"
            aria-labelledby="video-heading"
            className="relative z-10 border-t border-light-outline-variant bg-light-surface-container-lowest py-20 md:py-24"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 md:px-8">
              <div className="flex max-w-2xl flex-col gap-3" data-reveal>
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
                  {t.videosEyebrow}
                </span>
                <h2
                  id="video-heading"
                  className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-light-on-surface text-balance"
                >
                  {t.videosTitle}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {socialVideos.map((video, idx) => (
                  <article
                    key={video.id}
                    data-reveal
                    style={revealStyle(Math.min(idx, 3) * 60)}
                    className="flex flex-col overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest"
                  >
                    {video.embedUrl ? (
                      <iframe
                        src={video.embedUrl}
                        title={video.title}
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture"
                        className="aspect-[4/5] w-full border-0 bg-light-surface-container-low"
                      />
                    ) : null}
                    <div className="flex items-center justify-between gap-2 border-t border-light-outline-variant p-4">
                      <span className="truncate text-[14px] font-semibold text-light-on-surface">
                        {video.title}
                      </span>
                      <a
                        href={video.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-light-primary hover:underline"
                      >
                        <span>{t.videosFallback}</span>
                        <ExternalIcon className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* 7. FAQ (statis) & saran */}
        <div className="relative z-10">
          <FaqAndSuggestion />
        </div>

        {/* 8. Kontak CTA */}
        <section
          id="kontak"
          aria-labelledby="cta-heading"
          className="on-dark relative z-10 scroll-mt-20 overflow-hidden border-t border-white/10 bg-dark-surface text-dark-on-surface"
        >
          <div
            className="hero-grid pointer-events-none absolute inset-0 opacity-70"
            aria-hidden="true"
          />
          <div
            className="relative mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20"
            data-reveal
          >
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                {t.ctaBandEyebrow}
              </span>
              <h2
                id="cta-heading"
                className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-white text-balance"
              >
                {t.ctaBandTitle}
              </h2>
              <p className="text-[15px] leading-7 text-zinc-300">
                {t.ctaBandDesc}
              </p>
            </div>

            {mainWaUrl ? (
              <a
                href={mainWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[14px] font-semibold text-zinc-950 transition-colors duration-200 hover:bg-zinc-200"
              >
                <ChatIcon className="h-4 w-4" />
                <span>{t.ctaBandBtn}</span>
              </a>
            ) : null}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="on-dark relative z-10 border-t border-white/10 bg-dark-surface text-dark-on-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 py-14 md:px-8 md:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-4">
              <div className="flex items-center gap-3">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={brandName}
                    loading="lazy"
                    decoding="async"
                    className="h-10 w-10 object-contain"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-zinc-950">
                    <CarIcon />
                  </span>
                )}
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-headline text-[16px] font-semibold text-white">
                    {brandName}
                  </span>
                  <span className="text-[12px] text-zinc-400">
                    {t.footerTagline}
                  </span>
                </div>
              </div>
              <p className="max-w-md text-[13px] leading-6 text-zinc-400">
                {t.footerDisclaimer}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-12">
              <nav
                aria-label={t.footerNavTitle}
                className="flex flex-col gap-3 lg:col-span-3"
              >
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                  {t.footerNavTitle}
                </span>
                <div className="flex flex-col gap-2.5">
                  {[
                    { href: "#beranda", label: t.navHome },
                    { href: "#tentang", label: t.profileEyebrow },
                    { href: "#katalog", label: t.navVehicles },
                    { href: "#promo", label: t.navPromo },
                    ...(galleryItems.length > 0
                      ? [{ href: "#galeri", label: t.navGallery }]
                      : []),
                    { href: "#testimoni", label: t.navTestimonials },
                    { href: "#faq", label: t.navQa },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="w-fit text-[14px] text-zinc-200 transition-colors duration-200 hover:text-white"
                    >
                      {item.label}
                    </a>
                  ))}
                  <Link
                    href="/katalog"
                    className="w-fit text-[14px] text-zinc-200 transition-colors duration-200 hover:text-white"
                  >
                    {lang === "en" ? "Full Catalog" : "Semua Katalog"}
                  </Link>
                </div>
              </nav>

              <div className="flex flex-col gap-6 lg:col-span-3">
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    {t.footerContactTitle}
                  </span>
                  {footerContact.length === 0 ? (
                    <p className="text-[13px] text-zinc-400">
                      {t.footerNoContact}
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {footerContact.map((item) => (
                        <div
                          key={item.label}
                          className="flex flex-col gap-0.5 text-[13px]"
                        >
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                            {item.label}
                          </span>
                          {item.href ? (
                            <a
                              href={item.href}
                              {...(item.href.startsWith("mailto:")
                                ? {}
                                : {
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                  })}
                              className="w-fit break-all text-zinc-100 hover:underline"
                            >
                              {item.value}
                            </a>
                          ) : (
                            <span className="text-zinc-100">{item.value}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {socialLinks.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                      {t.footerSocialTitle}
                    </span>
                    <div className="flex flex-row gap-2">
                      {socialLinks.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={item.label}
                          title={item.label}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-100 transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <item.Icon />
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-6">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                  {t.footerMapTitle}
                </h3>
                <iframe
                  src={googleMapsEmbedUrl}
                  title={t.footerMapTitle}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="aspect-[4/3] w-full rounded-md border-0"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
            <span className="text-[12px] text-zinc-400">
              &copy; {new Date().getFullYear()} {brandName}
            </span>
            <div className="flex items-center gap-2 text-[12px] text-zinc-400">
              <span>Development &amp; Design By</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                <img
                  src="/niraspire-logo.jpg"
                  alt="Niraspire Labs"
                  loading="lazy"
                  decoding="async"
                  className="h-5 w-5 rounded-sm object-contain"
                />
                <span>Niraspire Labs</span>
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      {mainWaUrl ? (
        <a
          href={mainWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.navWa}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-white/15 bg-zinc-950 px-4 py-3 text-[13px] font-semibold text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)] transition-transform duration-200 hover:scale-[1.03] hover:bg-zinc-800 sm:bottom-6 sm:right-6"
        >
          <ChatIcon className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">{t.navWa}</span>
        </a>
      ) : null}
    </div>
  );
}

export function PublicLanding(props: PublicLandingProps) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <PublicLandingInner {...props} />
      </LanguageProvider>
    </MotionConfig>
  );
}
