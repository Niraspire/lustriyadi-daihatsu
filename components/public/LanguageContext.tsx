"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Lang = "id" | "en";

const COPY = {
  id: {
    skipToContent: "Lewati ke konten utama",
    mainNavLabel: "Navigasi utama",
    mobileNavLabel: "Navigasi mobile",
    personalSalesLabel: "Personal Sales Daihatsu",
    navHome: "Beranda",
    navVehicles: "Kendaraan",
    navPromo: "Promo",
    navGallery: "Galeri",
    navTestimonials: "Testimoni",
    navQa: "FAQ",
    navContact: "Kontak",
    navWa: "Chat WhatsApp",
    menuOpen: "Buka menu navigasi",
    menuClose: "Tutup menu navigasi",
    heroEyebrow: "Personal Sales Daihatsu • Purwokerto",
    heroFallbackTitle: "Temukan Mobil yang Tepat untuk Setiap Perjalanan",
    heroFallbackDesc:
      "Jelajahi pilihan kendaraan Daihatsu, cek promo yang sedang berlaku, dan konsultasikan kebutuhan Anda langsung melalui WhatsApp.",
    heroCtaCatalog: "Jelajahi Mobil",
    heroCtaWa: "Konsultasi via WhatsApp",
    heroSlidesLabel: "Navigasi slide hero",
    heroSlideWord: "Slide",
    heroScrollHint: "Gulir untuk menjelajah",
    statToday: "Tayangan Halaman Hari Ini",
    statMonth: "Tayangan Halaman Bulan Ini",
    statSold: "Unit Terjual",
    statNote: "Angka agregat halaman dan unit terjual yang tercatat.",
    catalogEyebrow: "Katalog pilihan",
    catalogTitle: "Model Daihatsu unggulan",
    catalogDesc:
      "Ketersediaan unit dan harga OTR dikonfirmasi langsung melalui WhatsApp.",
    catalogPriceList: "Minta pricelist",
    catalogEmptyTitle: "Katalog kendaraan belum tersedia",
    catalogEmptyDesc:
      "Daftar kendaraan sedang disiapkan. Silakan hubungi sales via WhatsApp untuk informasi model terbaru.",
    catalogSoldLabel: "unit terjual",
    catalogVariantFallback: "Konfirmasi varian via WhatsApp",
    askPrice: "Tanya penawaran",
    askUnit: "Tanya unit",
    promoEyebrow: "Promo aktif",
    promoTitle: "Penawaran yang sedang berlaku",
    promoEmptyTitle: "Belum ada promo aktif saat ini",
    promoEmptyDesc:
      "Promo yang sudah berakhir tidak ditampilkan. Hubungi sales untuk menanyakan informasi program terbaru.",
    promoTerms: "Area & ketentuan",
    promoCta: "Cek promo via WhatsApp",
    promoPosterMissing: "Poster belum tersedia",
    promoForVehicles: "Model terkait",
    promoAllVehicles: "Berlaku untuk seluruh model",
    profileEyebrow: "Personal sales",
    profileBio:
      "Personal sales Daihatsu wilayah Purwokerto, Banyumas, dan sekitarnya. Siap membantu konsultasi pemilihan unit, informasi promo berlaku, hingga proses serah terima kendaraan.",
    profileEmptyBio:
      "Siap membantu konsultasi pemilihan model, informasi promo wilayah, dan proses pemesanan kendaraan Daihatsu.",
    serviceAreaText: "Purwokerto, Banyumas & Sekitarnya",
    profileContactTitle: "Kontak sales",
    profileAreaLabel: "Area layanan",
    profileWhatsappLabel: "WhatsApp",
    monthlySalesEyebrow: "Penjualan bulanan",
    monthlySalesTitle: "Tren unit terjual",
    monthlySalesDesc:
      "Ringkasan unit terjual per bulan dari data penjualan yang tercatat.",
    monthlySalesEmpty: "Belum ada data penjualan bulanan yang tercatat.",
    monthlySalesUnit: "unit",
    galleryEyebrow: "Galeri dokumentasi",
    galleryTitle: "Serah terima & unit terbaru",
    galleryEmpty: "Foto dokumentasi belum diterbitkan.",
    galleryDialogLabel: "Pratinjau gambar galeri",
    galleryCloseLabel: "Tutup pratinjau gambar",
    galleryOpenLabel: "Perbesar gambar",
    testimonialsEyebrow: "Testimoni pelanggan",
    testimonialsTitle: "Pengalaman pelanggan",
    testimonialsEmpty: "Belum ada testimoni yang diterbitkan.",
    testimonialCarouselLabel: "Carousel testimoni pelanggan",
    videosEyebrow: "Video pilihan",
    videosTitle: "Postingan pilihan media sosial",
    videosFallback: "Buka postingan asli",
    qaEyebrow: "Tanya jawab",
    qaTitle: "Pertanyaan yang sering diajukan",
    qaDesc:
      "Informasi singkat seputar konsultasi, ketersediaan unit, dan cakupan layanan.",
    faqsEmpty: "Belum ada FAQ yang diterbitkan.",
    faqListLabel: "Daftar pertanyaan umum",
    saranEyebrow: "Kolom saran",
    saranTitle: "Sampaikan saran Anda",
    saranDesc:
      "Masukan Anda membantu kami menyajikan informasi unit dan layanan yang lebih baik.",
    saranName: "Nama",
    saranNamePh: "Contoh: Budi Santoso",
    saranMsg: "Saran",
    saranMsgPh: "Tulis saran atau masukan Anda",
    saranSubmit: "Kirim saran",
    saranSending: "Mengirim...",
    saranSuccess: "Terima kasih, saran Anda sudah tersimpan.",
    saranNetworkError: "Gagal terhubung ke server.",
    saranDefaultError: "Gagal mengirim saran. Silakan coba lagi.",
    ctaBandEyebrow: "Konsultasi langsung",
    ctaBandTitle: "Siap konsultasi pilihan mobil Daihatsu Anda?",
    ctaBandDesc:
      "Hubungi langsung via WhatsApp untuk konfirmasi ketersediaan unit, detail promo berlaku, atau jadwal konsultasi.",
    ctaBandBtn: "Hubungi via WhatsApp",
    footerDisclaimer:
      "Website ini merupakan kanal pemasaran personal sales independen dan bukan situs resmi Daihatsu atau dealer resmi. Ketersediaan unit, harga, dan ketentuan promo dikonfirmasi langsung oleh sales.",
    footerTagline: "Personal Sales Daihatsu",
    footerNavTitle: "Jelajahi",
    footerContactTitle: "Kontak",
    footerSocialTitle: "Media sosial",
    footerWhatsappLabel: "WhatsApp Bisnis",
    footerEmailLabel: "Email",
    footerAreaLabel: "Area layanan",
    footerNoContact: "Informasi kontak belum tersedia.",
    footerMapTitle: "Lokasi",
  },
  en: {
    skipToContent: "Skip to main content",
    mainNavLabel: "Main navigation",
    mobileNavLabel: "Mobile navigation",
    personalSalesLabel: "Daihatsu Personal Sales",
    navHome: "Home",
    navVehicles: "Vehicles",
    navPromo: "Promotions",
    navGallery: "Gallery",
    navTestimonials: "Testimonials",
    navQa: "FAQ",
    navContact: "Contact",
    navWa: "WhatsApp Chat",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    heroEyebrow: "Personal Sales Daihatsu • Purwokerto",
    heroFallbackTitle: "Find the Right Daihatsu for Every Journey",
    heroFallbackDesc:
      "Explore selected Daihatsu models, check active promotions in Purwokerto & Banyumas, and consult directly via WhatsApp.",
    heroCtaCatalog: "Explore Vehicles",
    heroCtaWa: "Consult via WhatsApp",
    heroSlidesLabel: "Hero slide navigation",
    heroSlideWord: "Slide",
    heroScrollHint: "Scroll to explore",
    statToday: "Page Views Today",
    statMonth: "Page Views This Month",
    statSold: "Units Sold",
    statNote: "Aggregate page views and units sold recorded so far.",
    catalogEyebrow: "Featured catalog",
    catalogTitle: "Featured Daihatsu models",
    catalogDesc:
      "Unit availability and OTR prices are confirmed directly via WhatsApp.",
    catalogPriceList: "Request pricelist",
    catalogEmptyTitle: "Vehicle catalog is not available yet",
    catalogEmptyDesc:
      "The vehicle list is being updated. Contact sales via WhatsApp for the latest models.",
    catalogSoldLabel: "units sold",
    catalogVariantFallback: "Confirm variant via WhatsApp",
    askPrice: "Request quote",
    askUnit: "Ask about unit",
    promoEyebrow: "Active promotion",
    promoTitle: "Current offers",
    promoEmptyTitle: "No active promotions right now",
    promoEmptyDesc:
      "Expired promotions are hidden. Contact sales for the latest program details.",
    promoTerms: "Area & terms",
    promoCta: "Check promo via WhatsApp",
    promoPosterMissing: "Poster not available yet",
    promoForVehicles: "Related models",
    promoAllVehicles: "Applies to all models",
    profileEyebrow: "Personal sales",
    profileBio:
      "Independent Daihatsu personal sales serving Purwokerto, Banyumas, and surrounding areas. Ready to assist with model consultation, active promo details, and vehicle handover.",
    profileEmptyBio:
      "Ready to help with vehicle selection, regional promotions, and Daihatsu purchase consultation.",
    serviceAreaText: "Purwokerto, Banyumas & Surrounding Areas",
    profileContactTitle: "Sales contact",
    profileAreaLabel: "Service area",
    profileWhatsappLabel: "WhatsApp",
    monthlySalesEyebrow: "Monthly sales",
    monthlySalesTitle: "Units sold trend",
    monthlySalesDesc:
      "Monthly units sold summary from recorded sales data.",
    monthlySalesEmpty: "No monthly sales data recorded yet.",
    monthlySalesUnit: "units",
    galleryEyebrow: "Gallery",
    galleryTitle: "Handovers & vehicle photos",
    galleryEmpty: "No published gallery photos yet.",
    galleryDialogLabel: "Gallery image preview",
    galleryCloseLabel: "Close image preview",
    galleryOpenLabel: "Enlarge image",
    testimonialsEyebrow: "Testimonials",
    testimonialsTitle: "Customer experiences",
    testimonialsEmpty: "No published testimonials yet.",
    testimonialCarouselLabel: "Customer testimonial carousel",
    videosEyebrow: "Featured videos",
    videosTitle: "Selected social posts",
    videosFallback: "Open original post",
    qaEyebrow: "Q&A",
    qaTitle: "Frequently asked questions",
    qaDesc:
      "Quick information about consultation, unit availability, and service coverage.",
    faqsEmpty: "No published FAQs yet.",
    faqListLabel: "Frequently asked questions list",
    saranEyebrow: "Suggestion box",
    saranTitle: "Share your feedback",
    saranDesc:
      "Your feedback helps us improve vehicle details and consultation service.",
    saranName: "Name",
    saranNamePh: "Example: Budi Santoso",
    saranMsg: "Suggestion",
    saranMsgPh: "Write your feedback or suggestion",
    saranSubmit: "Send suggestion",
    saranSending: "Sending...",
    saranSuccess: "Thank you, your suggestion has been saved.",
    saranNetworkError: "Could not connect to the server.",
    saranDefaultError: "Failed to send suggestion. Please try again.",
    ctaBandEyebrow: "Direct consultation",
    ctaBandTitle: "Ready to discuss your Daihatsu options?",
    ctaBandDesc:
      "Reach out via WhatsApp to confirm unit availability, active promo terms, or schedule a consultation.",
    ctaBandBtn: "Contact via WhatsApp",
    footerDisclaimer:
      "This website is an independent personal sales channel and is not an official Daihatsu or dealer website. Availability, pricing, and promo terms are confirmed directly by sales.",
    footerTagline: "Personal Sales Daihatsu",
    footerNavTitle: "Explore",
    footerContactTitle: "Contact",
    footerSocialTitle: "Social media",
    footerWhatsappLabel: "Business WhatsApp",
    footerEmailLabel: "Email",
    footerAreaLabel: "Service area",
    footerNoContact: "Contact information is not available yet.",
    footerMapTitle: "Location",
  },
} as const;

type CopyDict = Record<keyof typeof COPY.id, string>;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: CopyDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");

  function setLang(next: Lang) {
    setLangState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
  }

  return (
    <LanguageContext value={{ lang, setLang, t: COPY[lang] }}>
      {children}
    </LanguageContext>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
