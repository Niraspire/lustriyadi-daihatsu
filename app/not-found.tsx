import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 min-h-screen bg-light-surface flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex flex-col gap-4">
        <span className="font-mono text-sm text-light-on-surface-variant">404</span>
        <h1 className="font-headline text-2xl font-semibold text-light-on-surface">
          Halaman tidak ditemukan
        </h1>
        <p className="text-sm text-light-on-surface-variant">
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors duration-150 w-fit"
        >
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
