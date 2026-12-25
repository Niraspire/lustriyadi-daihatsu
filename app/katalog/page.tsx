import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CatalogClient } from "@/components/public/CatalogClient";
import { getPublishedCatalogVehicles } from "@/lib/queries";
import { STATIC_SITE_SETTINGS } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Katalog Kendaraan",
  description:
    "Daftar lengkap kendaraan Daihatsu yang dipasarkan di wilayah Purwokerto dan Banyumas. Cari model, filter kategori, dan konsultasi langsung via WhatsApp.",
};

async function CatalogContent() {
  await connection();
  const data = await getPublishedCatalogVehicles();
  return (
    <CatalogClient
      configured={data.configured}
      error={data.error}
      settings={STATIC_SITE_SETTINGS}
      vehicles={data.vehicles}
    />
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface p-8 text-center text-[14px] text-light-on-surface-variant">
          Memuat katalog kendaraan...
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
