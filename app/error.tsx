"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex-1 min-h-screen bg-light-surface flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex flex-col gap-4">
        <h1 className="font-headline text-2xl font-semibold text-light-on-surface">
          Terjadi gangguan sementara
        </h1>
        <p className="text-sm text-light-on-surface-variant">
          Halaman belum dapat dimuat saat ini. Silakan coba muat ulang beberapa saat lagi.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors duration-150 w-fit"
        >
          Muat ulang
        </button>
      </div>
    </main>
  );
}
