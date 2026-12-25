import { Suspense } from "react";
import { connection } from "next/server";
import { PublicLanding } from "@/components/public/PublicLanding";
import { getPublicSiteData } from "@/lib/queries";

async function HomeContent() {
  // Opt into per-request rendering so promo active window and live DB edits stay fresh.
  await connection();
  const data = await getPublicSiteData();
  return <PublicLanding {...data} />;
}

function HomeSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-light-surface" aria-busy="true">
      <div className="h-16 border-b border-light-outline-variant bg-light-surface-container-lowest" />
      <div className="min-h-[min(760px,calc(100svh-4rem))] bg-dark-surface" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-5 py-12 md:grid-cols-3 md:px-8">
        <div className="h-28 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest" />
        <div className="h-28 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest" />
        <div className="h-28 rounded-2xl bg-light-surface-container-high" />
      </div>
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-5 pb-16 md:grid-cols-2 md:px-8">
        <div className="h-80 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest" />
        <div className="h-80 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
