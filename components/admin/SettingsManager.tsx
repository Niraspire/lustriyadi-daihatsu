"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveSettingsAction } from "@/app/admin/actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { SiteSettings } from "@/lib/types";

export function SettingsManager({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = useState({
    salesName: initial.salesName ?? "",
    salesBio: initial.salesBio ?? "",
    salesEmail: initial.salesEmail ?? "",
    profileImageUrl: initial.profileImageUrl,
    heroTitle: initial.heroTitle ?? "",
    heroDescription: initial.heroDescription ?? "",
    heroImageUrl: initial.heroImageUrl,
    logoUrl: initial.logoUrl,
    whatsappNumber: initial.whatsappNumber ?? "",
    whatsappMessage: initial.whatsappMessage ?? "",
    serviceArea: initial.serviceArea ?? "",
    instagramUrl: initial.instagramUrl ?? "",
    facebookUrl: initial.facebookUrl ?? "",
    youtubeUrl: initial.youtubeUrl ?? "",
    tiktokUrl: initial.tiktokUrl ?? "",
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveSettingsAction(form);
      setFeedback({ ok: res.ok, text: res.message });
      if (res.ok) router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
          Pengaturan website & profil sales
        </h2>
        <p className="text-[13px] text-light-on-surface-variant">
          Semua perubahan di sini akan tampil pada halaman publik. Video media sosial pilihan diatur secara statis di file konfigurasi proyek.
        </p>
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

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <h3 className="font-headline text-[18px] font-semibold pb-2 border-b border-light-outline-variant">
          Identitas & profil sales
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="set-sales-name" className="text-[12px] font-semibold">
              Nama sales
            </label>
            <input
              id="set-sales-name"
              type="text"
              maxLength={120}
              value={form.salesName}
              onChange={(e) => setForm((f) => ({ ...f, salesName: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="set-area" className="text-[12px] font-semibold">
              Area layanan
            </label>
            <input
              id="set-area"
              type="text"
              maxLength={180}
              value={form.serviceArea}
              onChange={(e) => setForm((f) => ({ ...f, serviceArea: e.target.value }))}
              placeholder="Contoh: Purwokerto & Banyumas"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="set-bio" className="text-[12px] font-semibold">
            Deskripsi singkat profil
          </label>
          <textarea
            id="set-bio"
            rows={3}
            maxLength={1000}
            value={form.salesBio}
            onChange={(e) => setForm((f) => ({ ...f, salesBio: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImageUploadField
            id="set-profile-img"
            label="Foto profil sales"
            folder="settings"
            value={form.profileImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, profileImageUrl: url }))}
            previewClassName="h-32 w-32"
          />
          <ImageUploadField
            id="set-logo-img"
            label="Logo (opsional)"
            folder="settings"
            value={form.logoUrl}
            onChange={(url) => setForm((f) => ({ ...f, logoUrl: url }))}
            previewClassName="h-24 w-24"
          />
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <h3 className="font-headline text-[18px] font-semibold pb-2 border-b border-light-outline-variant">
          Teks & gambar hero utama
        </h3>
        <div className="flex flex-col gap-1">
          <label htmlFor="set-hero-title" className="text-[12px] font-semibold">
            Judul hero
          </label>
          <input
            id="set-hero-title"
            type="text"
            maxLength={180}
            value={form.heroTitle}
            onChange={(e) => setForm((f) => ({ ...f, heroTitle: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="set-hero-desc" className="text-[12px] font-semibold">
            Subjudul hero
          </label>
          <textarea
            id="set-hero-desc"
            rows={2}
            maxLength={1000}
            value={form.heroDescription}
            onChange={(e) => setForm((f) => ({ ...f, heroDescription: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
          />
        </div>
        <ImageUploadField
          id="set-hero-img"
          label="Gambar hero fallback (dipakai bila belum ada slide hero)"
          folder="hero"
          value={form.heroImageUrl}
          onChange={(url) => setForm((f) => ({ ...f, heroImageUrl: url }))}
        />
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <h3 className="font-headline text-[18px] font-semibold pb-2 border-b border-light-outline-variant">
          Kontak WhatsApp & media sosial
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="set-wa" className="text-[12px] font-semibold">
              Nomor WhatsApp
            </label>
            <input
              id="set-wa"
              type="text"
              maxLength={32}
              value={form.whatsappNumber}
              onChange={(e) => setForm((f) => ({ ...f, whatsappNumber: e.target.value }))}
              placeholder="Contoh: 0812xxxxxxxx"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="set-email" className="text-[12px] font-semibold">
              Email (opsional)
            </label>
            <input
              id="set-email"
              type="email"
              maxLength={160}
              value={form.salesEmail}
              onChange={(e) => setForm((f) => ({ ...f, salesEmail: e.target.value }))}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="set-wa-msg" className="text-[12px] font-semibold">
            Pesan awal WhatsApp
          </label>
          <textarea
            id="set-wa-msg"
            rows={2}
            maxLength={500}
            value={form.whatsappMessage}
            onChange={(e) => setForm((f) => ({ ...f, whatsappMessage: e.target.value }))}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(
            [
              { id: "set-ig", key: "instagramUrl", label: "URL Instagram (https://...)" },
              { id: "set-fb", key: "facebookUrl", label: "URL Facebook (https://...)" },
              { id: "set-yt", key: "youtubeUrl", label: "URL YouTube (https://...)" },
              { id: "set-tt", key: "tiktokUrl", label: "URL TikTok (https://...)" },
            ] as const
          ).map((field) => (
            <div key={field.id} className="flex flex-col gap-1">
              <label htmlFor={field.id} className="text-[12px] font-semibold">
                {field.label}
              </label>
              <input
                id={field.id}
                type="url"
                placeholder="https://..."
                value={form[field.key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [field.key]: e.target.value }))
                }
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan pengaturan"}
        </button>
      </div>
    </form>
  );
}
