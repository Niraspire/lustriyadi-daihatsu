"use client";

import { AlertIcon } from "@/components/icons";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Ya, hapus",
  cancelLabel = "Batalkan",
  pending = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 bg-dark-surface/60 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-error flex items-center justify-center shrink-0">
            <AlertIcon className="w-5 h-5" />
          </span>
          <div className="flex flex-col gap-1">
            <h2
              id="confirm-modal-title"
              className="font-headline text-[18px] font-semibold text-light-on-surface"
            >
              {title}
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">{description}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-[14px] font-semibold disabled:opacity-60"
          >
            {pending ? "Menghapus..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
