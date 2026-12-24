"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Lang = "id" | "en";

const COPY = {
  id: {
    navHome: "Beranda",
    navVehicles: "Kendaraan",
    navPromo: "Promo",
    navGallery: "Galeri",
    navQa: "Tanya Jawab",
    navContact: "Tentang & Kontak",
    navWa: "Chat WhatsApp",
    heroEyebrow: "Personal Sales Daihatsu • Purwokerto",
    heroFallbackTitle: "Temukan Mobil yang Tepat untuk Setiap Perjalanan",
    heroFallbackDesc:
      "Jelajahi pilihan kendaraan Daihatsu, cek promo yang sedang berlaku, dan konsultasikan kebutuhan Anda langsung melalui WhatsApp.",
    heroCtaCatalog: "Jelajahi Mobil",
    heroCtaWa: "Konsultasi via WhatsApp",
    statToday: "Pengunjung hari ini",
    statMonth: "Pengunjung bulan ini",
    statSold: "Unit terjual",
    catalogEyebrow: "Katalog pilihan",
    catalogTitle: "Model Daihatsu unggulan",
    catalogDesc:
      "Ketersediaan unit dan harga OTR dikonfirmasi langsung melalui WhatsApp.",
    catalogPriceList: "Minta pricelist",
    catalogEmptyTitle: "Katalog kendaraan belum tersedia",
    catalogEmptyDesc:
      "Daftar kendaraan sedang disiapkan. Silakan hubungi sales via WhatsApp untuk informasi model terbaru.",
    askPrice: "Tanya penawaran",
    askUnit: "Tanya unit",
    promoEyebrow: "Promo aktif",
    promoEmptyTitle: "Belum ada promo aktif saat ini",
    promoEmptyDesc:
      "Promo yang sudah berakhir tidak ditampilkan. Hubungi sales untuk menanyakan informasi program terbaru.",
    promoTerms: "Area & ketentuan",
    promoCta: "Cek promo via WhatsApp",
    profileEyebrow: "Personal sales",
    profileEmptyBio:
      "Siap membantu konsultasi pemilihan unit, informasi promo wilayah, dan proses pemesanan kendaraan Daihatsu.",
    galleryEyebrow: "Galeri dokumentasi",
    galleryTitle: "Serah terima & unit terbaru",
    galleryEmpty: "Foto dokumentasi belum diterbitkan.",
    testimonialsEyebrow: "Testimoni pelanggan",
    testimonialsTitle: "Pengalaman pelanggan",
    testimonialsEmpty: "Belum ada testimoni yang diterbitkan.",
    videosEyebrow: "Video pilihan",
    videosTitle: "Postingan pilihan media sosial",
    videosFallback: "Buka postingan asli",
    qaEyebrow: "Tanya jawab",
    qaTitle: "Pertanyaan yang sering diajukan",
    qaDesc:
      "Informasi singkat seputar konsultasi, ketersediaan unit, dan cakupan layanan.",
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
    ctaBandTitle: "Siap konsultasi pilihan mobil Daihatsu Anda?",
    ctaBandDesc:
      "Hubungi langsung via WhatsApp untuk konfirmasi ketersediaan unit, detail promo berlaku, atau jadwal konsultasi.",
    ctaBandBtn: "Hubungi via WhatsApp",
    footerDisclaimer:
      "Website ini merupakan kanal pemasaran personal sales independen dan bukan situs resmi Daihatsu atau dealer resmi. Ketersediaan unit, harga, dan ketentuan promo dikonfirmasi langsung oleh sales.",
  },
  en: {
    navHome: "Home",
    navVehicles: "Vehicles",
    navPromo: "Promotions",
    navGallery: "Gallery",
    navQa: "Q&A",
    navContact: "About & Contact",
    navWa: "WhatsApp Chat",
    heroEyebrow: "Personal Sales Daihatsu • Purwokerto",
    heroFallbackTitle: "Find the Right Car for Every Journey",
    heroFallbackDesc:
      "Explore Daihatsu vehicle options, check active promotions, and consult directly via WhatsApp.",
    heroCtaCatalog: "Explore Vehicles",
    heroCtaWa: "Consult via WhatsApp",
    statToday: "Visitors today",
    statMonth: "Visitors this month",
    statSold: "Units sold",
    catalogEyebrow: "Featured catalog",
    catalogTitle: "Featured Daihatsu models",
    catalogDesc:
      "Unit availability and OTR prices are confirmed directly via WhatsApp.",
    catalogPriceList: "Request pricelist",
    catalogEmptyTitle: "Vehicle catalog is not available yet",
    catalogEmptyDesc:
      "The vehicle list is being updated. Contact sales via WhatsApp for the latest models.",
    askPrice: "Request quote",
    askUnit: "Ask about unit",
    promoEyebrow: "Active promotion",
    promoEmptyTitle: "No active promotions right now",
    promoEmptyDesc:
      "Expired promotions are hidden. Contact sales for the latest program details.",
    promoTerms: "Area & terms",
    promoCta: "Check promo via WhatsApp",
    profileEyebrow: "Personal sales",
    profileEmptyBio:
      "Ready to help with vehicle selection, regional promotions, and Daihatsu purchase consultation.",
    galleryEyebrow: "Gallery",
    galleryTitle: "Handovers & vehicle photos",
    galleryEmpty: "No published gallery photos yet.",
    testimonialsEyebrow: "Testimonials",
    testimonialsTitle: "Customer experiences",
    testimonialsEmpty: "No published testimonials yet.",
    videosEyebrow: "Featured videos",
    videosTitle: "Selected social posts",
    videosFallback: "Open original post",
    qaEyebrow: "Q&A",
    qaTitle: "Frequently asked questions",
    qaDesc:
      "Quick information about consultation, unit availability, and service coverage.",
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
    ctaBandTitle: "Ready to discuss your Daihatsu options?",
    ctaBandDesc:
      "Reach out via WhatsApp to confirm unit availability, active promo terms, or schedule a consultation.",
    ctaBandBtn: "Contact via WhatsApp",
    footerDisclaimer:
      "This website is an independent personal sales channel and is not an official Daihatsu or dealer website. Availability, pricing, and promo terms are confirmed directly by sales.",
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
