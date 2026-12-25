"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteAdminUserAction,
  saveAdminUserAction,
  unlockAdminUserAction,
} from "@/app/admin/actions";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import {
  CloseIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons";
import type { AdminUserItem } from "@/lib/types";

interface AdminUsersManagerProps {
  admins: AdminUserItem[];
  currentAdminId: string;
  currentAdminRole: "admin" | "superadmin";
}

interface AdminFormState {
  id: string | null;
  username: string;
  password: string;
  role: "admin" | "superadmin";
  isActive: boolean;
}

const EMPTY_ADMIN_FORM: AdminFormState = {
  id: null,
  username: "",
  password: "",
  role: "admin",
  isActive: true,
};

function formatDateTimeId(iso: string | null): string {
  if (!iso) return "Belum pernah";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function AdminUsersManager({
  admins,
  currentAdminId,
  currentAdminRole,
}: AdminUsersManagerProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<AdminFormState>(EMPTY_ADMIN_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const activeAdminsCount = admins.filter((a) => a.isActive).length;
  const hasSuperadmin = admins.some((a) => a.isActive && a.role === "superadmin");
  const canManageOthers = currentAdminRole === "superadmin" || !hasSuperadmin;

  function showFeedback(ok: boolean, text: string) {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 4000);
  }

  function openCreate() {
    setForm(EMPTY_ADMIN_FORM);
    setModalOpen(true);
  }

  function openEdit(admin: AdminUserItem) {
    setForm({
      id: admin.id,
      username: admin.username,
      password: "",
      role: admin.role,
      isActive: admin.isActive,
    });
    setModalOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveAdminUserAction({
        id: form.id,
        username: form.username,
        password: form.password,
        role: form.role,
        isActive: form.isActive,
      });
      showFeedback(res.ok, res.message);
      if (res.ok) {
        setModalOpen(false);
        router.refresh();
      }
    });
  }

  function handleUnlock(admin: AdminUserItem) {
    startTransition(async () => {
      const res = await unlockAdminUserAction(admin.id);
      showFeedback(res.ok, res.message);
      if (res.ok) router.refresh();
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteAdminUserAction(deleteTarget.id);
      showFeedback(res.ok, res.message);
      setDeleteTarget(null);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
            Daftar Akun Admin ({admins.length})
          </h2>
          <p className="text-[13px] text-light-on-surface-variant">
            Admin aktif saat ini: {activeAdminsCount}. Minimal satu akun admin harus tetap aktif.
          </p>
        </div>

        {canManageOthers ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded bg-light-primary px-4 py-2 text-[14px] font-semibold text-light-on-primary transition-colors duration-150 hover:bg-light-primary-container"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Tambah Admin</span>
          </button>
        ) : null}
      </div>

      {!canManageOthers ? (
        <p className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 text-[13px] text-light-on-surface-variant">
          Akun Anda memiliki hak akses Admin. Anda dapat mengubah kata sandi akun Anda sendiri. Pengelolaan akun admin lain hanya dapat dilakukan oleh Super Admin.
        </p>
      ) : null}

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

      {admins.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
          <UsersIcon className="h-6 w-6 text-light-outline" />
          <p className="text-[14px] text-light-on-surface-variant">
            Belum ada akun admin terdaftar.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-light-outline-variant overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
          {admins.map((admin) => {
            const isSelf = admin.id === currentAdminId;
            const isLocked =
              Boolean(admin.lockedUntil) && new Date(admin.lockedUntil as string).getTime() > Date.now();
            const canEditThis =
              isSelf ||
              currentAdminRole === "superadmin" ||
              (!hasSuperadmin && admin.role !== "superadmin");
            const canDeleteThis =
              !isSelf &&
              canManageOthers &&
              !(admin.isActive && activeAdminsCount <= 1) &&
              (currentAdminRole === "superadmin" || admin.role !== "superadmin");

            return (
              <article
                key={admin.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                      {admin.username}
                    </h3>
                    {isSelf ? (
                      <span className="rounded-full bg-light-surface-container px-2 py-0.5 text-[11px] font-semibold text-light-on-surface">
                        Akun Anda
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        admin.role === "superadmin"
                          ? "bg-light-primary text-light-on-primary"
                          : "bg-light-secondary-container text-light-on-secondary-container"
                      }`}
                    >
                      {admin.role === "superadmin" ? "Super Admin" : "Admin"}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        admin.isActive
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-light-surface-container text-light-on-surface-variant"
                      }`}
                    >
                      {admin.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                    {isLocked ? (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-light-error">
                        Terkunci Sementara
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[12px] text-light-on-surface-variant">
                    <span>Login terakhir: {formatDateTimeId(admin.lastLoginAt)}</span>
                    <span>Dibuat: {formatDateTimeId(admin.createdAt)}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  {isLocked && canManageOthers ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleUnlock(admin)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                    >
                      Buka Kunci
                    </button>
                  ) : null}
                  {canEditThis ? (
                    <button
                      type="button"
                      onClick={() => openEdit(admin)}
                      className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                      <span>Edit Admin</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={!canDeleteThis || pending}
                    onClick={() => setDeleteTarget(admin)}
                    title={
                      isSelf
                        ? "Tidak dapat menghapus akun yang sedang digunakan"
                        : admin.isActive && activeAdminsCount <= 1
                          ? "Tidak dapat menghapus admin terakhir yang aktif"
                          : undefined
                    }
                    className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-3 py-1.5 text-[12px] font-semibold text-light-error hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    <span>Hapus Admin</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-surface/60 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-md flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2
                id="admin-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface"
              >
                {form.id ? "Edit Admin" : "Tambah Admin Baru"}
              </h2>
              <button
                type="button"
                aria-label="Tutup formulir admin"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="admin-username" className="text-[12px] font-semibold text-light-on-surface">
                Username *
              </label>
              <input
                id="admin-username"
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={form.username}
                onChange={(e) =>
                  setForm((f) => ({ ...f, username: e.target.value.toLowerCase() }))
                }
                placeholder="Contoh: admin.daihatsu"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px]"
              />
              <span className="text-[11px] text-light-on-surface-variant">
                Gunakan huruf kecil, angka, titik, garis bawah, atau tanda hubung.
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="admin-password" className="text-[12px] font-semibold text-light-on-surface">
                {form.id ? "Kata Sandi Baru (opsional)" : "Kata Sandi *"}
              </label>
              <input
                id="admin-password"
                type="password"
                required={!form.id}
                minLength={form.id ? undefined : 8}
                maxLength={200}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder={
                  form.id ? "Kosongkan jika tidak ingin mengubah" : "Minimal 8 karakter"
                }
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="admin-role" className="text-[12px] font-semibold text-light-on-surface">
                  Hak Akses
                </label>
                <select
                  id="admin-role"
                  value={form.role}
                  disabled={currentAdminRole !== "superadmin"}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      role: e.target.value === "superadmin" ? "superadmin" : "admin",
                    }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px] disabled:opacity-60"
                >
                  <option value="admin">Admin</option>
                  {currentAdminRole === "superadmin" ? (
                    <option value="superadmin">Super Admin</option>
                  ) : null}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="admin-active" className="text-[12px] font-semibold text-light-on-surface">
                  Status Akun
                </label>
                <select
                  id="admin-active"
                  value={form.isActive ? "active" : "inactive"}
                  disabled={form.id === currentAdminId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isActive: e.target.value === "active" }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px] disabled:opacity-60"
                >
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-light-outline-variant pt-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-[14px] font-semibold"
              >
                Batalkan
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded bg-light-primary px-5 py-2 text-[14px] font-semibold text-light-on-primary disabled:opacity-60"
              >
                {pending
                  ? "Menyimpan..."
                  : form.id
                    ? "Simpan Perubahan"
                    : "Tambah Admin"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus akun admin?"
        description={`Akun "${deleteTarget?.username ?? ""}" akan dihapus secara permanen dan tidak lagi dapat mengakses panel admin.`}
        confirmLabel="Hapus Admin"
        cancelLabel="Batalkan"
        pending={pending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
