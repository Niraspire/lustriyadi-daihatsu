"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteSuggestionAction,
  updateSuggestionStatusAction,
} from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { TrashIcon } from "@/components/icons";
import type { SuggestionItem } from "@/lib/types";
import { formatIndonesianDate } from "@/lib/validation";

const STATUS_LABEL: Record<SuggestionItem["status"], string> = {
  new: "Baru",
  read: "Dibaca",
  done: "Selesai",
};

export function SaranManager({ suggestions }: { suggestions: SuggestionItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | SuggestionItem["status"]>("all");
  const [activeId, setActiveId] = useState<string | null>(suggestions[0]?.id ?? null);
  const [deleteTarget, setDeleteTarget] = useState<SuggestionItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const newCount = suggestions.filter((s) => s.status === "new").length;
  const filtered = suggestions.filter((s) => filter === "all" || s.status === filter);
  const activeItem =
    filtered.find((s) => s.id === activeId) ?? filtered[0] ?? null;

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 3500);
  }

  function handleStatus(id: string, status: SuggestionItem["status"]) {
    startTransition(async () => {
      const res = await updateSuggestionStatusAction(id, status);
      showFeedback(res.ok, res.message);
      if (res.ok) router.refresh();
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteSuggestionAction(deleteTarget.id);
      showFeedback(res.ok, res.message);
      setDeleteTarget(null);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
          Kritik & saran pengunjung
        </h2>
        <p className="text-[13px] text-light-on-surface-variant">
          Pantau masukan dari formulir publik dan tandai status tindak lanjutnya.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between">
          <span className="text-[13px] text-light-on-surface-variant">Total saran</span>
          <span className="font-headline text-[20px] font-semibold tabular-nums">
            {suggestions.length}
          </span>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between">
          <span className="text-[13px] text-light-on-surface-variant">Belum dibaca</span>
          <span className="font-headline text-[20px] font-semibold tabular-nums">
            {newCount}
          </span>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between">
          <span className="text-[13px] text-light-on-surface-variant">Selesai</span>
          <span className="font-headline text-[20px] font-semibold tabular-nums">
            {suggestions.filter((s) => s.status === "done").length}
          </span>
        </div>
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

      {suggestions.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-md p-10 text-center text-[14px] text-light-on-surface-variant">
          Belum ada masukan pengunjung yang masuk.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="p-3 border-b border-light-outline-variant flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "new", label: "Baru" },
                  { id: "read", label: "Dibaca" },
                  { id: "done", label: "Selesai" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                    filter === tab.id
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <p className="p-6 text-[13px] text-light-on-surface-variant">
                Tidak ada saran untuk filter ini.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {filtered.map((item) => {
                  const selected = item.id === activeItem?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className={`w-full text-left p-4 flex flex-col gap-1 transition-colors duration-150 ${
                        selected
                          ? "bg-light-surface-container-low border-l-4 border-light-primary"
                          : "hover:bg-light-surface-container-low"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-light-on-surface truncate">
                          {item.senderName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            item.status === "new"
                              ? "bg-light-primary text-light-on-primary"
                              : "bg-light-surface-container text-light-on-surface-variant"
                          }`}
                        >
                          {STATUS_LABEL[item.status]}
                        </span>
                      </div>
                      <p className="text-[13px] text-light-on-surface-variant line-clamp-2">
                        {item.message}
                      </p>
                      <span className="font-mono text-[11px] text-light-outline tabular-nums">
                        {formatIndonesianDate(item.createdAt)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            {activeItem ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-light-outline-variant">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-headline text-[20px] font-semibold text-light-on-surface">
                        {activeItem.senderName}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          activeItem.status === "new"
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface-container text-light-on-surface-variant"
                        }`}
                      >
                        {STATUS_LABEL[activeItem.status]}
                      </span>
                    </div>
                    <span className="text-[12px] text-light-on-surface-variant font-mono tabular-nums">
                      Dikirim {formatIndonesianDate(activeItem.createdAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Hapus saran"
                    onClick={() => setDeleteTarget(activeItem)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-semibold text-light-error"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <p className="text-[15px] leading-[24px] text-light-on-surface whitespace-pre-wrap">
                    {activeItem.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
                  <button
                    type="button"
                    disabled={pending || activeItem.status === "read"}
                    onClick={() => handleStatus(activeItem.id, "read")}
                    className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-semibold disabled:opacity-50"
                  >
                    Tandai dibaca
                  </button>
                  <button
                    type="button"
                    disabled={pending || activeItem.status === "done"}
                    onClick={() => handleStatus(activeItem.id, "done")}
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-semibold disabled:opacity-50"
                  >
                    Tandai selesai
                  </button>
                </div>
              </>
            ) : (
              <p className="text-[13px] text-light-on-surface-variant">
                Pilih salah satu saran di sebelah kiri untuk membaca detailnya.
              </p>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus saran?"
        description={`Masukan dari "${deleteTarget?.senderName ?? ""}" akan dihapus permanen.`}
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
