"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateTestimonialModerationAction } from "@/app/admin/actions";
import type { TestimonialItem } from "@/lib/types";
import { formatIndonesianDate } from "@/lib/validation";

const STATUS_LABEL: Record<TestimonialItem["moderationStatus"], string> = {
  pending: "Menunggu persetujuan",
  approved: "Disetujui",
  rejected: "Ditolak",
};

export function TestimonialManager({ items }: { items: TestimonialItem[] }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function moderate(id: string, status: "approved" | "rejected") {
    startTransition(async () => {
      const result = await updateTestimonialModerationAction(id, status);
      setFeedback({ ok: result.ok, text: result.message });
      if (result.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
          Ulasan pelanggan ({items.length})
        </h2>
        <p className="text-[13px] text-light-on-surface-variant">
          Tinjau ulasan yang dikirim pelanggan. Hanya ulasan yang disetujui tampil di website.
        </p>
      </div>

      {feedback ? (
        <p
          role="status"
          className={`rounded border p-3 text-[13px] ${
            feedback.ok
              ? "border-light-primary bg-light-surface-container-low text-light-on-surface"
              : "border-light-error bg-red-50 text-light-error"
          }`}
        >
          {feedback.text}
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center text-[14px] text-light-on-surface-variant">
          Belum ada ulasan pelanggan.
        </div>
      ) : (
        <div className="divide-y divide-light-outline-variant overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                    {item.customerName}
                  </h3>
                  <span className="rounded-full bg-light-surface-container px-2 py-0.5 text-[11px] font-semibold text-light-on-surface-variant">
                    {STATUS_LABEL[item.moderationStatus]}
                  </span>
                  {item.rating ? (
                    <span
                      aria-label={`Rating ${item.rating} dari 5 bintang`}
                      className="text-[13px] tracking-wide text-amber-500"
                    >
                      {"★".repeat(item.rating)}
                      <span className="text-light-outline">{"★".repeat(5 - item.rating)}</span>
                    </span>
                  ) : null}
                </div>
                <p className="whitespace-pre-wrap text-[13px] leading-6 text-light-on-surface-variant">
                  “{item.content}”
                </p>
                <span className="text-[11px] text-light-outline">
                  {formatIndonesianDate(item.updatedAt)}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  disabled={pending || item.moderationStatus === "approved"}
                  onClick={() => moderate(item.id, "approved")}
                  className="rounded bg-light-primary px-3 py-2 text-[12px] font-semibold text-light-on-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={pending || item.moderationStatus === "rejected"}
                  onClick={() => moderate(item.id, "rejected")}
                  className="rounded border border-light-outline-variant px-3 py-2 text-[12px] font-semibold text-light-error disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
