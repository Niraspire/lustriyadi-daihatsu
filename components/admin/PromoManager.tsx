"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deletePromotionAction, savePromotionAction } from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { ChatIcon, EditIcon, PlusIcon, TrashIcon } from "@/components/icons";
import type { PromotionItem } from "@/lib/types";
import { formatIndonesianDate } from "@/lib/validation";

interface PromoFormState {
  id: string | null;
  title: string;
  description: string;
  posterUrl: string | null;
  startsAt: string;
  endsAt: string;
  serviceArea: string;
  terms: string;
  sortOrder: string;
  isPublished: boolean;
}

const EMPTY_FORM: PromoFormState = {
  id: null,
  title: "",
  description: "",
  posterUrl: null,
  startsAt: "",
  endsAt: "",
  serviceArea: "",
  terms: "",
  sortOrder: "0",
  isPublished: false,
};

const STATUS_BADGE: Record<PromotionItem["status"], { label: string; cls: string }> = {
  active: { label: "Published • Aktif", cls: "bg-light-primary text-light-on-primary" },
  upcoming: {
    label: "Mendatang",
    cls: "bg-light-secondary-container text-light-on-secondary-container",
  },
  expired: {
    label: "Kedaluwarsa",
    cls: "bg-light-surface-container text-light-on-surface-variant",
  },
  draft: {
    label: "Draft",
    cls: "bg-light-surface-container text-light-on-surface border border-light-outline-variant",
  },
};

export function PromoManager({ promotions }: { promotions: PromotionItem[] }) {
  const router = useRouter();
  const [form, setForm] = useState<PromoFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<PromotionItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dateInvalid =
    Boolean(form.startsAt && form.endsAt && form.endsAt < form.startsAt);

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function loadPromo(promo: PromotionItem) {
    setForm({
      id: promo.id,
      title: promo.title,
      description: promo.description ?? "",
      posterUrl: promo.posterUrl,
      startsAt: promo.startsAt ?? "",
      endsAt: promo.endsAt ?? "",
      serviceArea: promo.serviceArea ?? "",
      terms: promo.terms ?? "",
      sortOrder: String(promo.sortOrder),
      isPublished: promo.isPublished,
    });
  }

  function saveWithStatus(publishFlag: boolean) {
    if (dateInvalid) {
      showFeedback(false, "Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.");
      return;
    }
    startTransition(async () => {
      const res = await savePromotionAction({
        id: form.id,
        title: form.title,
        description: form.description,
        posterUrl: form.posterUrl,
        startsAt: form.startsAt || null,
        endsAt: form.endsAt || null,
        serviceArea: form.serviceArea,
        terms: form.terms,
        sortOrder: form.sortOrder,
        isPublished: publishFlag,
      });
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setForm(EMPTY_FORM);
        router.refresh();
      }
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveWithStatus(form.isPublished);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deletePromotionAction(deleteTarget.id);
      showFeedback(res.ok, res.message);
      if (form.id === deleteTarget.id) setForm(EMPTY_FORM);
      setDeleteTarget(null);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
              Daftar promo terkelola
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">
              Promo berstatus Draft, Mendatang, atau Kedaluwarsa tidak tampil sebagai promo aktif di halaman publik.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setForm(EMPTY_FORM)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold self-start sm:self-auto"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Promo baru</span>
          </button>
        </div>

        {feedback ? (
          <p
            role="status"
            className={`p-3 rounded text-[13px] border ${
              feedback.ok
                ? "bg-light-surface-container-low border-light-primary text-light-on-surface"
                : "bg-red-50 border-light-error text-light-error"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        {promotions.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-8 text-center text-[14px] text-light-on-surface-variant">
            Belum ada promo tersimpan.
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
            {promotions.map((promo) => {
              const badge = STATUS_BADGE[promo.status];
              return (
                <article
                  key={promo.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    {promo.posterUrl ? (
                      <img
                        src={promo.posterUrl}
                        alt={promo.title}
                        className="w-24 h-16 object-cover rounded border border-light-outline-variant shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-16 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-[11px] text-light-on-surface-variant shrink-0">
                        Tanpa poster
                      </div>
                    )}
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                          {promo.title}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-light-on-surface-variant">
                        <span className="font-mono tabular-nums">
                          {promo.startsAt ? formatIndonesianDate(promo.startsAt) : "—"} s.d.{" "}
                          {promo.endsAt ? formatIndonesianDate(promo.endsAt) : "—"}
                        </span>
                        {promo.serviceArea ? <span>Area: {promo.serviceArea}</span> : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => loadPromo(promo)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(promo)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-semibold text-light-error"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              {form.id ? "Edit promo" : "Editor promo & poster"}
            </h2>
            {form.id ? (
              <button
                type="button"
                onClick={() => setForm(EMPTY_FORM)}
                className="text-[12px] font-semibold text-light-on-surface-variant hover:text-light-on-surface"
              >
                Batalkan edit
              </button>
            ) : null}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="promo-title" className="text-[12px] font-semibold text-light-on-surface">
              Judul promo *
            </label>
            <input
              id="promo-title"
              type="text"
              required
              maxLength={160}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
            />
          </div>

          <ImageUploadField
            id="promo-poster-upload"
            label="Poster promo"
            folder="promotions"
            value={form.posterUrl}
            onChange={(url) => setForm((f) => ({ ...f, posterUrl: url }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="promo-start" className="text-[12px] font-semibold text-light-on-surface">
                Tanggal mulai
              </label>
              <input
                id="promo-start"
                type="date"
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="promo-end" className="text-[12px] font-semibold text-light-on-surface">
                Tanggal berakhir
              </label>
              <input
                id="promo-end"
                type="date"
                value={form.endsAt}
                onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
              />
            </div>
          </div>

          {dateInvalid ? (
            <p role="alert" className="text-[12px] text-light-error">
              Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.
            </p>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="promo-area" className="text-[12px] font-semibold text-light-on-surface">
                Area berlaku
              </label>
              <input
                id="promo-area"
                type="text"
                maxLength={180}
                value={form.serviceArea}
                onChange={(e) => setForm((f) => ({ ...f, serviceArea: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="promo-sort" className="text-[12px] font-semibold text-light-on-surface">
                Urutan
              </label>
              <input
                id="promo-sort"
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="promo-desc" className="text-[12px] font-semibold text-light-on-surface">
              Deskripsi promo
            </label>
            <textarea
              id="promo-desc"
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="promo-terms" className="text-[12px] font-semibold text-light-on-surface">
              Syarat & ketentuan
            </label>
            <textarea
              id="promo-terms"
              rows={2}
              maxLength={1500}
              value={form.terms}
              onChange={(e) => setForm((f) => ({ ...f, terms: e.target.value }))}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              disabled={pending || !form.title.trim()}
              onClick={() => saveWithStatus(false)}
              className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-semibold text-light-on-surface disabled:opacity-50"
            >
              Simpan draft
            </button>
            <button
              type="button"
              disabled={pending || !form.title.trim() || dateInvalid}
              onClick={() => saveWithStatus(true)}
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-semibold disabled:opacity-50"
            >
              {pending ? "Menyimpan..." : "Publikasikan promo"}
            </button>
          </div>
        </form>

        <aside className="lg:col-span-5 flex flex-col gap-3">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            Pratinjau tampilan publik
          </h2>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
            <div className="h-44 bg-light-surface-container-low flex items-center justify-center">
              {form.posterUrl ? (
                <img
                  src={form.posterUrl}
                  alt="Pratinjau poster promo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[12px] text-light-on-surface-variant">
                  Poster akan tampil di sini
                </span>
              )}
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-semibold">
                  Promo aktif
                </span>
                <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                  {form.startsAt || "—"} – {form.endsAt || "—"}
                </span>
              </div>
              <h3 className="font-headline text-[20px] font-semibold text-light-on-surface">
                {form.title || "Judul promo"}
              </h3>
              <p className="text-[13px] text-light-on-surface-variant">
                {form.description || "Deskripsi promo akan tampil di bagian ini."}
              </p>
              {form.serviceArea || form.terms ? (
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-[12px] text-light-on-surface-variant">
                  {[form.serviceArea, form.terms].filter(Boolean).join(" • ")}
                </div>
              ) : null}
              <span className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-semibold">
                <ChatIcon className="w-4 h-4" />
                <span>Cek promo via WhatsApp</span>
              </span>
            </div>
          </article>
        </aside>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus promo?"
        description={`Promo "${deleteTarget?.title ?? ""}" akan dihapus dan poster di Vercel Blob akan dibersihkan.`}
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
