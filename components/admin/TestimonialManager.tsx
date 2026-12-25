"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteTestimonialAction,
  saveTestimonialAction,
} from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { CloseIcon, EditIcon, PlusIcon, TrashIcon } from "@/components/icons";
import type { TestimonialItem } from "@/lib/types";

interface TestimonialFormState {
  id: string | null;
  customerName: string;
  content: string;
  sortOrder: string;
  isPublished: boolean;
}

const EMPTY_FORM: TestimonialFormState = {
  id: null,
  customerName: "",
  content: "",
  sortOrder: "0",
  isPublished: false,
};

export function TestimonialManager({ items }: { items: TestimonialItem[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<TestimonialFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, sortOrder: String(items.length) });
    setModalOpen(true);
  }

  function openEdit(item: TestimonialItem) {
    setForm({
      id: item.id,
      customerName: item.customerName,
      content: item.content,
      sortOrder: String(item.sortOrder),
      isPublished: item.isPublished,
    });
    setModalOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveTestimonialAction({
        id: form.id,
        customerName: form.customerName,
        content: form.content,
        sortOrder: form.sortOrder,
        isPublished: form.isPublished,
      });
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setModalOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteTestimonialAction(deleteTarget.id);
      showFeedback(res.ok, res.message);
      setDeleteTarget(null);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
            Testimoni pelanggan ({items.length})
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Pastikan izin publikasi dari pelanggan sebelum mengubah status menjadi Published.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold self-start sm:self-auto"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Tambah testimoni</span>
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

      {items.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center text-[14px] text-light-on-surface-variant">
          Belum ada testimoni tersimpan.
        </div>
      ) : (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden divide-y divide-light-outline-variant">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                    {item.customerName}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.isPublished
                        ? "bg-light-primary text-light-on-primary"
                        : "bg-light-surface-container text-light-on-surface-variant"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-[13px] text-light-on-surface-variant line-clamp-2">
                  “{item.content}”
                </p>
                <span className="text-[12px] text-light-outline tabular-nums">
                  Urutan: {item.sortOrder}
                </span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-semibold text-light-error"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="testimonial-modal-title"
          className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2 id="testimonial-modal-title" className="font-headline text-[18px] font-semibold">
                {form.id ? "Edit testimoni" : "Tambah testimoni"}
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="testi-name" className="text-[12px] font-semibold">
                Nama pelanggan *
              </label>
              <input
                id="testi-name"
                type="text"
                required
                maxLength={120}
                value={form.customerName}
                onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="testi-content" className="text-[12px] font-semibold">
                Kutipan testimoni *
              </label>
              <textarea
                id="testi-content"
                rows={4}
                required
                maxLength={1500}
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="testi-sort" className="text-[12px] font-semibold">
                  Urutan tampil
                </label>
                <input
                  id="testi-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="testi-status" className="text-[12px] font-semibold">
                  Status
                </label>
                <select
                  id="testi-status"
                  value={form.isPublished ? "published" : "draft"}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isPublished: e.target.value === "published" }))
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[14px]"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[14px] font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold disabled:opacity-60"
              >
                {pending ? "Menyimpan..." : "Simpan testimoni"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus testimoni?"
        description={`Testimoni dari "${deleteTarget?.customerName ?? ""}" akan dihapus permanen.`}
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
