"use client";

import { useState } from "react";
import { ChevronDownIcon, SendIcon } from "@/components/icons";
import { useLang } from "@/components/public/LanguageContext";
import { STATIC_FAQS_EN, STATIC_FAQS_ID } from "@/lib/site-config";

export function FaqAndReview() {
  const { lang, t } = useLang();
  const faqs = lang === "en" ? STATIC_FAQS_EN : STATIC_FAQS_ID;
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
  const [senderName, setSenderName] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: senderName, rating, content: message, website }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? t.saranDefaultError,
        });
      } else {
        setSenderName("");
        setRating(0);
        setMessage("");
        setWebsite("");
        setFeedback({ type: "ok", text: t.saranSuccess });
      }
    } catch {
      setFeedback({ type: "err", text: t.saranNetworkError });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-t border-light-outline-variant bg-light-surface py-20 md:py-24"
    >
      <div
        id="faq"
        className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-5 md:px-8 lg:grid-cols-12 lg:gap-10"
      >
        <div className="flex flex-col gap-6 lg:col-span-7" data-reveal>
          <div className="flex max-w-2xl flex-col gap-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
              {t.qaEyebrow}
            </span>
            <h2
              id="faq-heading"
              className="font-headline text-[clamp(1.65rem,3.4vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-light-on-surface text-balance"
            >
              {t.qaTitle}
            </h2>
            <p className="text-[15px] leading-7 text-light-on-surface-variant">
              {t.qaDesc}
            </p>
          </div>

          {faqs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-8 text-center text-[14px] text-light-on-surface-variant">
              {t.faqsEmpty}
            </div>
          ) : (
            <div
              className="overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest"
              aria-label={t.faqListLabel}
            >
              {faqs.map((item, idx) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className={idx === 0 ? "" : "border-t border-light-outline-variant"}
                  >
                    <h3>
                      <button
                        type="button"
                        id={`faq-trigger-${item.id}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left transition-colors duration-200 hover:bg-light-surface-container-low md:px-6"
                      >
                        <span className="flex items-baseline gap-4">
                          <span
                            className="hidden font-mono text-[11px] tabular-nums text-light-outline sm:inline"
                            aria-hidden="true"
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-headline text-[15px] font-semibold leading-6 text-light-on-surface md:text-[16px]">
                            {item.question}
                          </span>
                        </span>
                        <ChevronDownIcon
                          className={`h-5 w-5 shrink-0 text-light-on-surface-variant transition-transform duration-300 ${
                            isOpen ? "rotate-180 text-light-primary" : ""
                          }`}
                        />
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${item.id}`}
                      hidden={!isOpen}
                      className="px-5 pb-5 md:px-6 md:pb-6"
                    >
                      <p className="max-w-2xl pl-0 text-[14px] leading-7 text-light-on-surface-variant sm:pl-9">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5" data-reveal>
          <div className="flex flex-col gap-4 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-[0_20px_50px_-32px_rgba(0,0,0,0.25)] md:p-8">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-light-on-surface-variant">
                {t.saranEyebrow}
              </span>
              <h3 className="font-headline text-[22px] font-semibold leading-tight text-light-on-surface">
                {t.saranTitle}
              </h3>
              <p className="text-[13px] leading-6 text-light-on-surface-variant">
                {t.saranDesc}
              </p>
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
                  autoComplete="name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={t.saranNamePh}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
              </div>

              <fieldset className="flex flex-col gap-1.5">
                <legend className="text-[12px] font-semibold text-light-on-surface">
                  {t.saranRating} *
                </legend>
                <div className="flex items-center gap-1" role="radiogroup" aria-label={t.saranRating}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <label
                      key={value}
                      className="cursor-pointer rounded p-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-light-primary"
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="rating"
                        value={value}
                        required
                        checked={rating === value}
                        onChange={() => setRating(value)}
                        aria-label={`${value} dari 5 bintang`}
                      />
                      <span
                        aria-hidden="true"
                        className={`text-[28px] leading-none ${
                          value <= rating ? "text-amber-500" : "text-light-outline"
                        }`}
                      >
                        ★
                      </span>
                    </label>
                  ))}
                  <span className="ml-2 text-[13px] text-light-on-surface-variant">
                    {rating ? `${rating}/5` : "—"}
                  </span>
                </div>
              </fieldset>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="saran-pesan"
                  className="text-[12px] font-semibold text-light-on-surface"
                >
                  {t.saranMsg}
                </label>
                <textarea
                  id="saran-pesan"
                  name="content"
                  rows={4}
                  required
                  minLength={5}
                  maxLength={1500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.saranMsgPh}
                  className="w-full resize-y rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-[14px] font-semibold text-light-on-primary transition-colors duration-200 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SendIcon className="h-4 w-4" />
                <span>{submitting ? t.saranSending : t.saranSubmit}</span>
              </button>

              {feedback ? (
                <p
                  role="status"
                  aria-live="polite"
                  className={`rounded-xl border p-3 text-[13px] leading-5 ${
                    feedback.type === "ok"
                      ? "border-light-primary bg-light-surface-container-low text-light-on-surface"
                      : "border-red-200 bg-red-50 text-light-error"
                  }`}
                >
                  {feedback.text}
                </p>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
