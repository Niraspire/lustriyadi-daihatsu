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
    <div className="min-h-screen bg-light-surface">
      <div className="h-16 border-b border-light-outline-variant bg-light-surface-container-lowest" />
      <div className="min-h-[500px] bg-dark-surface" />
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-24 rounded-md bg-light-surface-container-lowest border border-light-outline-variant" />
        <div className="h-24 rounded-md bg-light-surface-container-lowest border border-light-outline-variant" />
        <div className="h-24 rounded-md bg-light-surface-container-lowest border border-light-outline-variant" />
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
