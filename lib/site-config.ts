import type { FaqItem, SiteSettings } from "@/lib/types";

/**
 * Static site configuration replacing the removed `site_settings` and `faqs` tables.
 * Non-secret defaults can be overridden via environment variables where appropriate.
 */
export const STATIC_SITE_SETTINGS: SiteSettings = {
  salesName: process.env.NEXT_PUBLIC_SALES_NAME?.trim() || "Lustriyadi",
  salesBio:
    "Personal sales Daihatsu wilayah Purwokerto, Banyumas, dan sekitarnya. Siap membantu konsultasi pemilihan unit, informasi promo berlaku, hingga proses serah terima kendaraan.",
  salesEmail:
    process.env.NEXT_PUBLIC_SALES_EMAIL?.trim() || "Lustriyadi35@gmail.com",
  profileImageUrl: null,
  heroTitle: "Temukan Mobil Daihatsu yang Tepat untuk Setiap Perjalanan",
  heroDescription:
    "Jelajahi model Daihatsu pilihan, cek promo resmi yang sedang berlaku di wilayah Purwokerto & Banyumas, dan konsultasikan kebutuhan Anda langsung via WhatsApp.",
  heroImageUrl: null,
  logoUrl: "/logo.png",
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "087738766236",
  whatsappMessage:
    "Halo Mas Lustriyadi, saya ingin konsultasi pilihan unit Daihatsu area Purwokerto.",
  serviceArea: "Purwokerto, Banyumas & Sekitarnya",
  instagramUrl:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
    "https://www.instagram.com/lustriyadi?knvt=YWFsbGQ3YmJ1OXoy",
  facebookUrl:
    process.env.NEXT_PUBLIC_FACEBOOK_URL?.trim() ||
    "https://www.facebook.com/share/151Dp8Ecvdu/",
  youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE_URL?.trim() || null,
  tiktokUrl:
    process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() ||
    "https://tiktok.com/@yadi72569",
  updatedAt: null,
};

export const STATIC_FAQS_ID: FaqItem[] = [
  {
    id: "faq-1",
    question: "Apakah Anda dealer resmi Daihatsu dari PT Armada Internasional Motor?",
    answer:
      "Ya. Kami merupakan dealer resmi Daihatsu di bawah PT Armada Internasional Motor yang melayani Purwokerto, Banyumas, dan sekitarnya. Website ini menjadi kanal informasi dan konsultasi bagi pelanggan.",
    sortOrder: 1,
  },
  {
    id: "faq-2",
    question: "Bagaimana cara menanyakan harga OTR dan ketersediaan unit terbaru?",
    answer:
      "Anda dapat langsung menekan tombol Konsultasi via WhatsApp pada kartu kendaraan atau tombol WhatsApp mengambang. Ketersediaan unit dan harga OTR dikonfirmasi langsung oleh sales sesuai wilayah.",
    sortOrder: 2,
  },
  {
    id: "faq-3",
    question: "Apakah melayani pembelian tunai maupun kredit?",
    answer:
      "Ya, konsultasi tersedia untuk pembelian tunai maupun kredit. Informasi simulasi angsuran dan persyaratan dokumen akan dijelaskan langsung melalui WhatsApp.",
    sortOrder: 3,
  },
  {
    id: "faq-4",
    question: "Wilayah mana saja yang dilayani?",
    answer:
      "Fokus layanan meliputi Purwokerto, Kabupaten Banyumas, serta area sekitar Jawa Tengah bagian barat sesuai ketentuan promo dan pengiriman yang berlaku.",
    sortOrder: 4,
  },
  {
    id: "faq-5",
    question: "Apakah bisa menjadwalkan test drive atau konsultasi tatap muka?",
    answer:
      "Bisa. Silakan hubungi melalui WhatsApp untuk menyepakati jadwal dan lokasi konsultasi atau test drive unit yang tersedia.",
    sortOrder: 5,
  },
];

export const STATIC_FAQS_EN: FaqItem[] = [
  {
    id: "faq-1",
    question: "Are you an official Daihatsu dealer under PT Armada Internasional Motor?",
    answer:
      "Yes. We are an official Daihatsu dealer under PT Armada Internasional Motor, serving Purwokerto, Banyumas, and surrounding areas. This website provides information and consultation for customers.",
    sortOrder: 1,
  },
  {
    id: "faq-2",
    question: "How can I check the latest OTR price and unit availability?",
    answer:
      "Click the WhatsApp consultation button on any vehicle card or the floating WhatsApp button. Unit availability and OTR pricing are confirmed directly by the sales representative.",
    sortOrder: 2,
  },
  {
    id: "faq-3",
    question: "Are both cash and installment purchases supported?",
    answer:
      "Yes. Both cash and financing consultations are available. Installment details and document requirements will be explained directly via WhatsApp.",
    sortOrder: 3,
  },
  {
    id: "faq-4",
    question: "Which service areas are covered?",
    answer:
      "Primary service coverage includes Purwokerto, Banyumas Regency, and nearby areas in western Central Java depending on applicable terms.",
    sortOrder: 4,
  },
  {
    id: "faq-5",
    question: "Can I schedule a test drive or in-person consultation?",
    answer:
      "Yes. Please reach out via WhatsApp to arrange a convenient time and location for a consultation or unit test drive.",
    sortOrder: 5,
  },
];
