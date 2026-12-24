"use client";

import {
  ArrowRightIcon,
  CarIcon,
  ChatIcon,
  CheckCircleIcon,
  ExternalIcon,
  EyeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UsersIcon,
} from "@/components/icons";
import { FaqAndSuggestion } from "@/components/public/FaqAndSuggestion";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { HeroSlideshow } from "@/components/public/HeroSlideshow";
import { LanguageProvider, useLang } from "@/components/public/LanguageContext";
import { PublicHeader } from "@/components/public/PublicHeader";
import { VisitTracker } from "@/components/public/VisitTracker";
import { SOCIAL_VIDEOS } from "@/lib/social-videos";
import type {
  GalleryItem,
  HeroSlideItem,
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
  getInitials,
  isSafeMediaUrl,
} from "@/lib/validation";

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
}: PublicLandingProps) {
  const { t } = useLang();

  const brandName = settings.salesName || "Daihatsu Purwokerto";
  const baseWaMessage =
    settings.whatsappMessage ||
    "Halo, saya ingin konsultasi pilihan unit Daihatsu area Purwokerto.";
  const mainWaUrl = buildWhatsappUrl(settings.whatsappNumber, baseWaMessage);

  const spotlightVehicles = vehicles.length >= 2 ? vehicles.slice(0, 2) : vehicles;
  const compactVehicles = vehicles.length > 2 ? vehicles.slice(2, 5) : [];

  const socialVideos = SOCIAL_VIDEOS.map((item) => ({
    ...item,
    embedUrl: buildSocialEmbedUrl(item.platform, item.permalink),
  })).filter((item) => isSafeMediaUrl(item.permalink));

  const socialLinks = [
    settings.instagramUrl
      ? { label: "Instagram", href: settings.instagramUrl }
      : null,
    settings.facebookUrl
      ? { label: "Facebook", href: settings.facebookUrl }
      : null,
    settings.youtubeUrl
      ? { label: "YouTube", href: settings.youtubeUrl }
      : null,
    settings.tiktokUrl ? { label: "TikTok", href: settings.tiktokUrl } : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item));

  return (
    <div className="min-h-screen flex flex-col">
      <VisitTracker />
      <PublicHeader
        brandName={brandName}
        logoUrl={settings.logoUrl}
        serviceArea={settings.serviceArea}
        whatsappUrl={mainWaUrl}
      />

      <main className="flex-1">
        {!configured || error ? (
          <div className="bg-light-surface-container-low border-b border-light-outline-variant px-4 py-2.5 text-center text-[13px] text-light-on-surface-variant">
            {!configured
              ? "Database belum dikonfigurasi. Lengkapi environment variables Neon untuk menampilkan konten dari Admin Dashboard."
              : "Sebagian konten sementara belum dapat dimuat dari database."}
          </div>
        ) : null}

        <HeroSlideshow
          slides={heroSlides}
          heroTitle={settings.heroTitle}
          heroDescription={settings.heroDescription}
          heroImageUrl={settings.heroImageUrl}
          whatsappUrl={mainWaUrl}
        />

        <section
          aria-label="Statistik kunjungan dan unit terjual"
          className="bg-light-surface-container-low border-b border-light-outline-variant py-6"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.statToday}
                </span>
                <span className="font-display text-[32px] leading-[36px] font-bold text-light-on-surface tabular-nums">
                  {visits.today.toLocaleString("id-ID")}
                </span>
              </div>
              <span className="w-11 h-11 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0">
                <EyeIcon />
              </span>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.statMonth}
                </span>
                <span className="font-display text-[32px] leading-[36px] font-bold text-light-on-surface tabular-nums">
                  {visits.thisMonth.toLocaleString("id-ID")}
                </span>
              </div>
              <span className="w-11 h-11 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0">
                <UsersIcon />
              </span>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.statSold}
                </span>
                <span className="font-display text-[32px] leading-[36px] font-bold text-light-on-surface tabular-nums">
                  {settings.unitsSold.toLocaleString("id-ID")}
                </span>
              </div>
              <span className="w-11 h-11 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <CheckCircleIcon />
              </span>
            </div>
          </div>
        </section>

        <section id="katalog" className="py-16">
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.catalogEyebrow}
                </span>
                <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[44px] font-bold text-light-on-surface">
                  {t.catalogTitle}
                </h2>
                <p className="text-[15px] text-light-on-surface-variant">
                  {t.catalogDesc}
                </p>
              </div>
              {mainWaUrl ? (
                <a
                  href={buildWhatsappUrl(
                    settings.whatsappNumber,
                    "Halo, boleh minta daftar harga OTR terbaru?"
                  ) ?? mainWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-[14px] font-semibold text-light-primary hover:bg-light-surface-container-low transition-colors duration-150 self-start md:self-auto"
                >
                  <span>{t.catalogPriceList}</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              ) : null}
            </div>

            {vehicles.length === 0 ? (
              <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-12 text-center flex flex-col items-center gap-2">
                <CarIcon className="w-7 h-7 text-light-outline" />
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  {t.catalogEmptyTitle}
                </h3>
                <p className="text-[14px] text-light-on-surface-variant max-w-md">
                  {t.catalogEmptyDesc}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {spotlightVehicles.map((vehicle) => {
                    const waUrl = buildWhatsappUrl(
                      settings.whatsappNumber,
                      `Halo, saya tertarik dengan unit ${vehicle.name}. Mohon informasi lebih lanjut.`
                    );
                    return (
                      <article
                        key={vehicle.id}
                        className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between hover:border-light-primary transition-colors duration-150"
                      >
                        <div>
                          <div className="w-full h-60 bg-light-surface-container-low overflow-hidden flex items-center justify-center">
                            {vehicle.imageUrl ? (
                              <img
                                src={vehicle.imageUrl}
                                alt={vehicle.name}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <CarIcon className="w-10 h-10 text-light-outline" />
                            )}
                          </div>
                          <div className="p-6 flex flex-col gap-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {vehicle.category ? (
                                <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant text-[12px] font-semibold">
                                  {vehicle.category}
                                </span>
                              ) : (
                                <span />
                              )}
                              <span className="font-mono text-[14px] font-medium text-light-primary tabular-nums">
                                {vehicle.priceLabel || t.askPrice}
                              </span>
                            </div>
                            <h3 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
                              {vehicle.name}
                            </h3>
                            {vehicle.description ? (
                              <p className="text-[15px] leading-[24px] text-light-on-surface-variant">
                                {vehicle.description}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <footer className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[13px] text-light-on-surface-variant">
                            {vehicle.variant || "Konfirmasi varian via WhatsApp"}
                          </span>
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-150"
                            >
                              <ChatIcon className="w-4 h-4" />
                              <span>{t.askUnit}</span>
                            </a>
                          ) : null}
                        </footer>
                      </article>
                    );
                  })}
                </div>

                {compactVehicles.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {compactVehicles.map((vehicle) => {
                      const waUrl = buildWhatsappUrl(
                        settings.whatsappNumber,
                        `Halo, saya ingin bertanya tentang ${vehicle.name}.`
                      );
                      return (
                        <article
                          key={vehicle.id}
                          className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between hover:border-light-primary transition-colors duration-150"
                        >
                          <div>
                            <div className="w-full h-48 bg-light-surface-container-low overflow-hidden flex items-center justify-center">
                              {vehicle.imageUrl ? (
                                <img
                                  src={vehicle.imageUrl}
                                  alt={vehicle.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <CarIcon className="w-8 h-8 text-light-outline" />
                              )}
                            </div>
                            <div className="p-6 flex flex-col gap-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                                  {vehicle.category || vehicle.variant || "Daihatsu"}
                                </span>
                                <span className="font-mono text-[13px] font-medium text-light-primary tabular-nums">
                                  {vehicle.priceLabel || t.askPrice}
                                </span>
                              </div>
                              <h3 className="font-headline text-[20px] leading-[26px] font-semibold text-light-on-surface">
                                {vehicle.name}
                              </h3>
                              {vehicle.description ? (
                                <p className="text-[13px] leading-[20px] text-light-on-surface-variant">
                                  {vehicle.description}
                                </p>
                              ) : null}
                            </div>
                          </div>
                          {waUrl ? (
                            <footer className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[14px] font-semibold text-light-primary hover:underline"
                              >
                                {t.askUnit}
                              </a>
                              <ExternalIcon className="w-4 h-4 text-light-primary" />
                            </footer>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                ) : null}
              </>
            )}
          </div>
        </section>

        <section
          id="promo"
          className="py-16 bg-light-surface-container-low border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-6">
            {promotions.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.promoEyebrow}
                </span>
                <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
                  {t.promoEmptyTitle}
                </h2>
                <p className="text-[14px] text-light-on-surface-variant max-w-md">
                  {t.promoEmptyDesc}
                </p>
              </div>
            ) : (
              promotions.map((promo) => {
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
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                  >
                    <div className="lg:col-span-6 min-h-[240px] bg-light-surface-container flex items-center justify-center">
                      {promo.posterUrl ? (
                        <img
                          src={promo.posterUrl}
                          alt={promo.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[13px] text-light-on-surface-variant">
                          Poster belum tersedia
                        </span>
                      )}
                    </div>
                    <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between gap-6">
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold">
                            {t.promoEyebrow}
                          </span>
                          {dateLabel ? (
                            <span className="font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                              {dateLabel}
                            </span>
                          ) : null}
                        </div>
                        <h2 className="font-headline text-[26px] leading-[32px] md:text-[32px] md:leading-[38px] font-bold text-light-on-surface">
                          {promo.title}
                        </h2>
                        {promo.description ? (
                          <p className="text-[15px] leading-[24px] text-light-on-surface-variant">
                            {promo.description}
                          </p>
                        ) : null}
                        {promo.serviceArea || promo.terms ? (
                          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                            <span className="text-[12px] font-semibold text-light-on-surface">
                              {t.promoTerms}
                            </span>
                            <span className="text-[13px] text-light-on-surface-variant">
                              {[promo.serviceArea, promo.terms].filter(Boolean).join(" • ")}
                            </span>
                          </div>
                        ) : null}
                      </div>
                      {waUrl ? (
                        <div>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-150"
                          >
                            <ChatIcon className="w-4 h-4" />
                            <span>{t.promoCta}</span>
                          </a>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <section id="tentang" className="py-16">
          <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-6">
              <div className="flex items-center gap-4">
                {settings.profileImageUrl ? (
                  <img
                    src={settings.profileImageUrl}
                    alt={brandName}
                    loading="lazy"
                    className="w-20 h-20 rounded-full object-cover border border-light-outline-variant shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[22px] font-semibold shrink-0">
                    {getInitials(brandName)}
                  </div>
                )}
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant">
                    {t.profileEyebrow}
                  </span>
                  <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface truncate">
                    {brandName}
                  </h2>
                  {settings.serviceArea ? (
                    <span className="text-[13px] text-light-on-surface-variant">
                      {settings.serviceArea}
                    </span>
                  ) : null}
                </div>
              </div>

              <p className="text-[15px] leading-[24px] text-light-on-surface-variant">
                {settings.salesBio || t.profileEmptyBio}
              </p>

              <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant text-[14px]">
                {settings.whatsappNumber ? (
                  <div className="flex items-center gap-2.5 text-light-on-surface">
                    <PhoneIcon className="w-4 h-4 text-light-primary" />
                    <span className="font-mono tabular-nums">{settings.whatsappNumber}</span>
                  </div>
                ) : null}
                {settings.salesEmail ? (
                  <div className="flex items-center gap-2.5 text-light-on-surface">
                    <MailIcon className="w-4 h-4 text-light-primary" />
                    <a href={`mailto:${settings.salesEmail}`} className="hover:underline break-all">
                      {settings.salesEmail}
                    </a>
                  </div>
                ) : null}
                {settings.serviceArea ? (
                  <div className="flex items-center gap-2.5 text-light-on-surface">
                    <MapPinIcon className="w-4 h-4 text-light-primary" />
                    <span>{settings.serviceArea}</span>
                  </div>
                ) : null}
              </div>
            </div>

            <div id="galeri" className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.galleryEyebrow}
                </span>
                <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
                  {t.galleryTitle}
                </h2>
              </div>
              <GalleryGrid items={galleryItems} emptyText={t.galleryEmpty} />
            </div>
          </div>
        </section>

        <section
          id="testimoni"
          className="py-16 bg-light-surface-container-low border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                {t.testimonialsEyebrow}
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[44px] font-bold text-light-on-surface">
                {t.testimonialsTitle}
              </h2>
            </div>

            {testimonials.length === 0 ? (
              <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-8 text-center text-[14px] text-light-on-surface-variant">
                {t.testimonialsEmpty}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((item) => (
                  <article
                    key={item.id}
                    className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4"
                  >
                    <p className="text-[15px] leading-[24px] text-light-on-surface-variant">
                      “{item.content}”
                    </p>
                    <header className="flex items-center gap-3 pt-4 border-t border-light-outline-variant">
                      <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center text-[12px] font-semibold shrink-0">
                        {getInitials(item.customerName)}
                      </div>
                      <h3 className="text-[15px] font-semibold text-light-on-surface">
                        {item.customerName}
                      </h3>
                    </header>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {socialVideos.length > 0 ? (
          <section
            id="video"
            className="py-16 bg-light-surface border-t border-light-outline-variant"
          >
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-8">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  {t.videosEyebrow}
                </span>
                <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[44px] font-bold text-light-on-surface">
                  {t.videosTitle}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {socialVideos.map((video) => (
                  <article
                    key={video.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col"
                  >
                    {video.embedUrl ? (
                      <iframe
                        src={video.embedUrl}
                        title={video.title}
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture"
                        className="w-full aspect-[4/5] border-0 bg-light-surface-container-low"
                      />
                    ) : null}
                    <div className="p-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-light-on-surface truncate">
                        {video.title}
                      </span>
                      <a
                        href={video.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-light-primary hover:underline shrink-0"
                      >
                        <span>{t.videosFallback}</span>
                        <ExternalIcon className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <FaqAndSuggestion />

        <section className="py-16 border-t border-light-outline-variant bg-light-surface">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="rounded-md bg-light-primary text-light-on-primary p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-2xl">
                <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-primary">
                  {t.ctaBandTitle}
                </h2>
                <p className="text-[15px] text-light-on-primary-container">
                  {t.ctaBandDesc}
                </p>
              </div>
              {mainWaUrl ? (
                <a
                  href={mainWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors duration-150 shrink-0"
                >
                  <ChatIcon className="w-4 h-4 text-light-primary" />
                  <span>{t.ctaBandBtn}</span>
                </a>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-light-surface-container-low border-t border-light-outline-variant py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5 max-w-xl">
            <span className="font-headline text-[16px] font-semibold text-light-on-surface">
              {brandName} — Personal Sales Daihatsu
            </span>
            <p className="text-[13px] leading-[20px] text-light-on-surface-variant">
              {t.footerDisclaimer}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] font-semibold">
            {mainWaUrl && settings.whatsappNumber ? (
              <a
                href={mainWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-on-surface hover:text-light-primary tabular-nums"
              >
                WA: {settings.whatsappNumber}
              </a>
            ) : null}
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-on-surface hover:text-light-primary"
              >
                {item.label}
              </a>
            ))}
            {settings.salesEmail ? (
              <a
                href={`mailto:${settings.salesEmail}`}
                className="text-light-on-surface hover:text-light-primary"
              >
                {settings.salesEmail}
              </a>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PublicLanding(props: PublicLandingProps) {
  return (
    <LanguageProvider>
      <PublicLandingInner {...props} />
    </LanguageProvider>
  );
}
