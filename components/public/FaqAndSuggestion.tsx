"use client";

import { useState } from "react";
import { ChevronDownIcon, SendIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";

const FAQ_ID = [
  {
    q: "Bagaimana cara memastikan ketersediaan unit dan harga terbaru?",
    a: "Hubungi langsung melalui tombol WhatsApp pada website ini. Website tidak menampilkan stok real-time sehingga konfirmasi unit, warna, dan harga OTR dilakukan langsung bersama sales.",
  },
  {
    q: "Apakah bisa menjadwalkan konsultasi atau kunjungan ke lokasi?",
    a: "Bisa. Kirimkan model yang diminati dan lokasi Anda melalui WhatsApp untuk menyesuaikan jadwal konsultasi sesuai area layanan.",
  },
  {
    q: "Apakah website ini situs resmi Daihatsu?",
    a: "Bukan. Website ini merupakan kanal pemasaran personal sales independen untuk memudahkan calon pelanggan melihat informasi awal dan menghubungi sales.",
  },
  {
    q: "Apakah promo di halaman ini selalu berlaku?",
    a: "Promo yang tampil adalah promo berstatus aktif sesuai periode yang ditetapkan. Ketentuan lengkap dan kelayakan area selalu dikonfirmasi langsung via WhatsApp.",
  },
];

const FAQ_EN = [
  {
    q: "How do I confirm unit availability and current pricing?",
    a: "Reach out directly via the WhatsApp button on this site. Real-time stock is not displayed here, so availability, colors, and OTR prices are confirmed directly with sales.",
  },
  {
    q: "Can I schedule a consultation at my location?",
    a: "Yes. Share your preferred model and location via WhatsApp to coordinate consultation timing within the service area.",
  },
  {
    q: "Is this the official Daihatsu website?",
    a: "No. This is an independent personal sales channel designed to share initial information and make it easier to contact sales.",
  },
  {
    q: "Are the listed promotions always valid?",
    a: "Only active promotions within their configured dates are displayed. Complete terms and area eligibility are confirmed directly via WhatsApp.",
  },
];

export function FaqAndSuggestion() {
  const { lang, t } = useLang();
  const [openIndex, setOpenIndex] = useState<number>(0);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const faqs = lang === "id" ? FAQ_ID : FAQ_EN;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName, message, website }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Gagal mengirim saran. Silakan coba lagi.",
        });
      } else {
        setSenderName("");
        setMessage("");
        setWebsite("");
        setFeedback({ type: "ok", text: t.saranSuccess });
      }
    } catch {
      setFeedback({ type: "err", text: "Gagal terhubung ke server." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="tanya-saran"
      className="py-16 bg-light-surface border-t border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-light-on-surface-variant">
              {t.qaEyebrow}
            </span>
            <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[44px] font-bold text-light-on-surface">
              {t.qaTitle}
            </h2>
            <p className="text-[15px] text-light-on-surface-variant">{t.qaDesc}</p>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant overflow-hidden">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`qa-panel-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-light-surface-container-low transition-colors duration-150"
                  >
                    <span className="font-headline text-[16px] font-semibold text-light-on-surface">
                      {item.q}
                    </span>
                    <ChevronDownIcon
                      className={`w-5 h-5 text-light-on-surface-variant transition-transform duration-150 ${
                        isOpen ? "rotate-180 text-light-primary" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div id={`qa-panel-${idx}`} className="px-6 pb-4">
                      <p className="text-[15px] leading-[24px] text-light-on-surface-variant">
                        {item.a}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant">
              {t.saranEyebrow}
            </span>
            <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
              {t.saranTitle}
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">{t.saranDesc}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="hidden" aria-hidden="true">
              <label htmlFor="saran-website">Website</label>
              <input
                id="saran-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="saran-nama"
                className="text-[12px] font-semibold text-light-on-surface"
              >
                {t.saranName}
              </label>
              <input
                id="saran-nama"
                name="senderName"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={t.saranNamePh}
                className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="saran-pesan"
                className="text-[12px] font-semibold text-light-on-surface"
              >
                {t.saranMsg}
              </label>
              <textarea
                id="saran-pesan"
                name="message"
                rows={4}
                required
                minLength={5}
                maxLength={1500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.saranMsgPh}
                className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-150"
            >
              <SendIcon className="w-4 h-4" />
              <span>{submitting ? t.saranSending : t.saranSubmit}</span>
            </button>

            {feedback ? (
              <p
                role="status"
                className={`p-3 rounded text-[13px] border ${
                  feedback.type === "ok"
                    ? "bg-light-surface-container-low border-light-primary text-light-on-surface"
                    : "bg-red-50 border-light-error text-light-error"
                }`}
              >
                {feedback.text}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
