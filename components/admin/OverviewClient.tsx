"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveMonthlySaleAction } from "@/app/admin/actions";
import {
  ArrowRightIcon,
  BarChartIcon,
  CarIcon,
  CheckCircleIcon,
  EyeIcon,
  LineChartIcon,
  PieChartIcon,
  UsersIcon,
} from "@/components/icons";
import type {
  MonthlySaleItem,
  PromotionItem,
  SuggestionItem,
  VehicleItem,
  VisitStats,
} from "@/lib/types";
import { formatIndonesianDate, formatMonthLabel } from "@/lib/validation";

interface OverviewClientProps {
  username: string;
  unitsSold: number;
  visits: VisitStats;
  vehicles: VehicleItem[];
  counts: {
    vehiclesTotal: number;
    vehiclesPublished: number;
    promosActive: number;
    promosTotal: number;
    galleryTotal: number;
    galleryPublished: number;
    testimonialsTotal: number;
    testimonialsPublished: number;
    slidesTotal: number;
    suggestionsNew: number;
  };
  expiringSoon: PromotionItem[];
  recentSuggestions: SuggestionItem[];
  monthlySales: MonthlySaleItem[];
  currentMonthKey: string;
}

const PIE_COLORS = [
  "text-chart-blue-deep",
  "text-chart-blue",
  "text-chart-blue-mid",
  "text-chart-blue-pale",
  "text-chart-blue-tint",
];

const PIE_SWATCHES = [
  "bg-chart-blue-deep",
  "bg-chart-blue",
  "bg-chart-blue-mid",
  "bg-chart-blue-pale",
  "bg-chart-blue-tint",
];

export function OverviewClient({
  username,
  unitsSold,
  visits,
  vehicles,
  counts,
  expiringSoon,
  recentSuggestions,
  monthlySales,
  currentMonthKey,
}: OverviewClientProps) {
  const router = useRouter();
  const [chartType, setChartType] = useState<"bar" | "line" | "pie" | "table">("bar");
  const [saleVehicleId, setSaleVehicleId] = useState(vehicles[0]?.id ?? "");
  const [saleMonth, setSaleMonth] = useState(currentMonthKey);
  const [saleUnits, setSaleUnits] = useState("");
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const activeVehicleId =
    vehicles.find((v) => v.id === saleVehicleId)?.id ?? vehicles[0]?.id ?? "";

  function showToast(ok: boolean, text: string) {
    setToast({ ok, text });
    setTimeout(() => setToast(null), 3500);
  }

  function handleSaveMonthlySale(e: React.FormEvent) {
    e.preventDefault();
    if (!activeVehicleId) {
      showToast(false, "Tambahkan model kendaraan terlebih dahulu di menu Katalog Kendaraan.");
      return;
    }
    startTransition(async () => {
      const res = await saveMonthlySaleAction({
        vehicleId: activeVehicleId,
        month: saleMonth,
        unitsSold: saleUnits || "0",
      });
      if (res.ok) {
        setSaleUnits("");
        router.refresh();
      }
      showToast(res.ok, res.message);
    });
  }

  const maxMonthly = Math.max(1, ...monthlySales.map((m) => m.unitsSold));
  const totalMonthly = monthlySales.reduce((acc, m) => acc + m.unitsSold, 0);

  const soldVehicles = vehicles.filter((v) => v.soldCount > 0);
  const totalVehicleSold = soldVehicles.reduce((acc, v) => acc + v.soldCount, 0);
  const circumference = 2 * Math.PI * 44;
  const pieSegments = soldVehicles.reduce<
    { vehicle: VehicleItem; pct: number; dash: number; offset: number; idx: number }[]
  >((acc, v, idx) => {
    const prevOffset =
      acc.length > 0 ? acc[acc.length - 1].offset - acc[acc.length - 1].dash : 0;
    const ratio = totalVehicleSold > 0 ? v.soldCount / totalVehicleSold : 0;
    const dash = ratio * circumference;
    acc.push({
      vehicle: v,
      pct: Math.round(ratio * 100),
      dash,
      offset: prevOffset,
      idx,
    });
    return acc;
  }, []);

  const linePoints =
    monthlySales.length > 0
      ? monthlySales.map((m, idx) => {
          const x =
            monthlySales.length === 1
              ? 300
              : 56 + (idx * 488) / (monthlySales.length - 1);
          const y = 170 - (m.unitsSold / maxMonthly) * 125;
          return { x, y, m };
        })
      : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
            Ringkasan ({username})
          </h2>
          <p className="text-[14px] text-light-on-surface-variant">
            Pantau kunjungan nyata, ringkasan konten, dan catatan unit terjual.
          </p>
        </div>
        {toast ? (
          <p
            role="status"
            className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border ${
              toast.ok
                ? "bg-light-surface-container-low border-light-primary text-light-on-surface"
                : "bg-red-50 border-light-error text-light-error"
            }`}
          >
            {toast.text}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-light-on-surface-variant">
              Page views hari ini
            </span>
            <EyeIcon className="w-4 h-4 text-light-primary" />
          </div>
          <span className="font-display text-[28px] leading-[32px] font-bold text-light-on-surface tabular-nums">
            {visits.today.toLocaleString("id-ID")}
          </span>
          <span className="text-[11px] text-light-on-surface-variant">
            Tayangan halaman (bukan unique visitors)
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-light-on-surface-variant">
              Page views bulan ini
            </span>
            <UsersIcon className="w-4 h-4 text-light-primary" />
          </div>
          <span className="font-display text-[28px] leading-[32px] font-bold text-light-on-surface tabular-nums">
            {visits.thisMonth.toLocaleString("id-ID")}
          </span>
          <span className="text-[11px] text-light-on-surface-variant">
            Akumulasi tayangan bulan berjalan
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-light-on-surface-variant">
              Total unit terjual
            </span>
            <CheckCircleIcon className="w-4 h-4 text-light-primary" />
          </div>
          <span className="font-display text-[28px] leading-[32px] font-bold text-light-on-surface tabular-nums">
            {unitsSold.toLocaleString("id-ID")}
          </span>
          <span className="text-[11px] text-light-on-surface-variant">
            Dihitung dari catatan penjualan bulanan
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Kendaraan", value: `${counts.vehiclesPublished}/${counts.vehiclesTotal}`, href: "/admin/catalog" },
          { label: "Promo aktif", value: `${counts.promosActive}/${counts.promosTotal}`, href: "/admin/promo" },
          { label: "Galeri terbit", value: `${counts.galleryPublished}/${counts.galleryTotal}`, href: "/admin/gallery" },
          { label: "Testimoni terbit", value: `${counts.testimonialsPublished}/${counts.testimonialsTotal}`, href: "/admin/testimonials" },
          { label: "Saran baru", value: String(counts.suggestionsNew), href: "/admin/saran" },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 hover:border-light-primary transition-colors duration-150 flex flex-col gap-1"
          >
            <span className="text-[12px] text-light-on-surface-variant">{card.label}</span>
            <span className="font-mono text-[18px] font-medium text-light-on-surface tabular-nums">
              {card.value}
            </span>
          </Link>
        ))}
      </div>

      {expiringSoon.length > 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-light-on-surface">
            Promo segera berakhir (7 hari ke depan)
          </span>
          <div className="flex flex-wrap gap-2">
            {expiringSoon.map((promo) => (
              <Link
                key={promo.id}
                href="/admin/promo"
                className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold"
              >
                {promo.title} (s.d. {formatIndonesianDate(promo.endsAt)})
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-headline text-[20px] font-semibold text-light-on-surface">
              Grafik penjualan unit
            </h3>
            <p className="text-[13px] text-light-on-surface-variant tabular-nums">
              {chartType === "pie"
                ? `Total ${totalVehicleSold} unit tercatat per model`
                : `Total ${totalMonthly} unit tercatat dari ${monthlySales.length} bulan terakhir`}
            </p>
          </div>

          <div
            role="group"
            aria-label="Pilih tipe grafik penjualan"
            className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-low p-1 self-start sm:self-auto"
          >
            {(
              [
                { id: "bar", label: "Batang", Icon: BarChartIcon },
                { id: "line", label: "Garis", Icon: LineChartIcon },
                { id: "pie", label: "Lingkaran", Icon: PieChartIcon },
                { id: "table", label: "Tabel", Icon: BarChartIcon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = chartType === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChartType(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-semibold transition-colors duration-150 ${
                    active
                      ? "bg-light-surface-container-lowest text-light-on-surface"
                      : "text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-chart-blue-deep" : ""}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {chartType === "bar" ? (
          monthlySales.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-light-on-surface-variant border border-dashed border-light-outline-variant rounded">
              Belum ada catatan penjualan bulanan. Tambahkan angka di formulir bawah untuk menampilkan grafik.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                className="grid gap-3 items-end h-52 pt-4 border-b border-light-outline-variant"
                style={{ gridTemplateColumns: `repeat(${monthlySales.length}, minmax(0, 1fr))` }}
              >
                {monthlySales.map((m, idx) => {
                  const pct = Math.max(4, Math.round((m.unitsSold / maxMonthly) * 100));
                  const isLast = idx === monthlySales.length - 1;
                  return (
                    <div key={m.saleMonth} className="flex flex-col items-center justify-end h-full gap-1.5">
                      <span className="font-mono text-[13px] text-light-on-surface tabular-nums">
                        {m.unitsSold}
                      </span>
                      <div
                        className={`w-full max-w-[44px] rounded-t transition-colors duration-150 ${
                          isLast ? "bg-chart-blue-deep" : "bg-chart-blue-mid hover:bg-chart-blue"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div
                className="grid gap-3 text-center"
                style={{ gridTemplateColumns: `repeat(${monthlySales.length}, minmax(0, 1fr))` }}
              >
                {monthlySales.map((m) => (
                  <span key={m.saleMonth} className="text-[12px] font-semibold text-light-on-surface-variant">
                    {formatMonthLabel(m.saleMonth)}
                  </span>
                ))}
              </div>
            </div>
          )
        ) : null}

        {chartType === "line" ? (
          linePoints.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-light-on-surface-variant border border-dashed border-light-outline-variant rounded">
              Belum ada catatan penjualan bulanan.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              <svg viewBox="0 0 600 200" className="w-full h-52" role="img" aria-label="Grafik garis penjualan bulanan">
                <line x1="40" y1="45" x2="560" y2="45" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" className="text-light-outline-variant" />
                <line x1="40" y1="108" x2="560" y2="108" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" className="text-light-outline-variant" />
                <line x1="40" y1="170" x2="560" y2="170" stroke="currentColor" strokeWidth="1" className="text-light-outline-variant" />
                {linePoints.length > 1 ? (
                  <polyline
                    points={linePoints.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-chart-blue-deep"
                  />
                ) : null}
                {linePoints.map((p) => (
                  <g key={p.m.saleMonth} className="text-chart-blue-deep">
                    <circle cx={p.x} cy={p.y} r="4.5" fill="currentColor" />
                    <text
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      className="fill-light-on-surface font-mono text-[11px]"
                    >
                      {p.m.unitsSold}
                    </text>
                    <text
                      x={p.x}
                      y="190"
                      textAnchor="middle"
                      className="fill-light-on-surface-variant text-[11px]"
                    >
                      {formatMonthLabel(p.m.saleMonth)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )
        ) : null}

        {chartType === "pie" ? (
          totalVehicleSold === 0 ? (
            <p className="py-10 text-center text-[13px] text-light-on-surface-variant border border-dashed border-light-outline-variant rounded">
              Belum ada angka terjual per model. Catat penjualan bulanan per model di formulir di bawah.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex items-center justify-center py-2">
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" role="img" aria-label="Diagram lingkaran distribusi penjualan per model">
                    {pieSegments.map((seg) => (
                      <circle
                        key={seg.vehicle.id}
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="18"
                        strokeDasharray={`${seg.dash} ${circumference}`}
                        strokeDashoffset={seg.offset}
                        className={PIE_COLORS[seg.idx % PIE_COLORS.length]}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-display text-[24px] font-semibold text-light-on-surface tabular-nums">
                      {totalVehicleSold}
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant">Total unit</span>
                  </div>
                </div>
              </div>
              <div className="md:col-span-7 flex flex-col gap-2">
                {pieSegments.map((seg) => (
                  <div
                    key={seg.vehicle.id}
                    className="flex items-center justify-between p-2.5 rounded bg-light-surface-container-low border border-light-outline-variant"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-3 h-3 rounded-full shrink-0 border border-light-outline-variant ${
                          PIE_SWATCHES[seg.idx % PIE_SWATCHES.length]
                        }`}
                      />
                      <span className="text-[13px] text-light-on-surface">{seg.vehicle.name}</span>
                    </div>
                    <span className="font-mono text-[13px] text-light-on-surface tabular-nums">
                      {seg.vehicle.soldCount} unit ({seg.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : null}

        {chartType === "table" ? (
          monthlySales.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-light-on-surface-variant border border-dashed border-light-outline-variant rounded">
              Belum ada catatan penjualan bulanan.
            </p>
          ) : (
            <div className="overflow-x-auto border border-light-outline-variant rounded-md">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-[12px] text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Bulan</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Unit Terjual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {monthlySales.map((m) => (
                    <tr key={m.saleMonth}>
                      <td className="px-4 py-2.5 text-light-on-surface">
                        {formatMonthLabel(m.saleMonth)} {m.saleMonth.slice(0, 4)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-light-on-surface">
                        {m.unitsSold.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}

        <form
          onSubmit={handleSaveMonthlySale}
          className="pt-4 border-t border-light-outline-variant flex flex-wrap items-end gap-3"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="sale-vehicle" className="text-[12px] font-semibold text-light-on-surface">
              Model kendaraan
            </label>
            <select
              id="sale-vehicle"
              required
              disabled={vehicles.length === 0}
              value={activeVehicleId}
              onChange={(e) => setSaleVehicleId(e.target.value)}
              className="min-w-44 max-w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface disabled:opacity-60"
            >
              {vehicles.length === 0 ? (
                <option value="">Belum ada kendaraan</option>
              ) : (
                vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="sale-month" className="text-[12px] font-semibold text-light-on-surface">
              Catat bulan
            </label>
            <input
              id="sale-month"
              type="month"
              required
              value={saleMonth}
              onChange={(e) => setSaleMonth(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] text-light-on-surface"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="sale-units" className="text-[12px] font-semibold text-light-on-surface">
              Jumlah unit
            </label>
            <input
              id="sale-units"
              type="number"
              min={0}
              max={10000}
              required
              value={saleUnits}
              onChange={(e) => setSaleUnits(e.target.value)}
              placeholder="0"
              className="w-28 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[13px] text-light-on-surface tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={pending || vehicles.length === 0}
            className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container disabled:opacity-60"
          >
            Simpan bulan
          </button>
          {vehicles.length === 0 ? (
            <p className="w-full text-[12px] text-light-on-surface-variant">
              Tambahkan model kendaraan di menu Katalog Kendaraan sebelum mencatat penjualan bulanan.
            </p>
          ) : null}
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Daftar kendaraan
              </h3>
              <p className="text-[13px] text-light-on-surface-variant">
                {counts.vehiclesTotal} / 5 model terdaftar
              </p>
            </div>
            <Link
              href="/admin/catalog"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container"
            >
              <span>Kelola katalog</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          {vehicles.length === 0 ? (
            <p className="p-6 text-[13px] text-light-on-surface-variant">
              Belum ada kendaraan ditambahkan.
            </p>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {vehicles.map((v) => (
                <div key={v.id} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {v.imageUrl ? (
                      <img
                        src={v.imageUrl}
                        alt={v.name}
                        className="w-14 h-10 object-cover rounded border border-light-outline-variant shrink-0"
                      />
                    ) : (
                      <span className="w-14 h-10 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-light-outline shrink-0">
                        <CarIcon className="w-4 h-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-light-on-surface truncate">
                        {v.name}
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant truncate">
                        {v.isPublished ? "Published" : "Draft"} • {v.soldCount} terjual
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] text-light-on-surface tabular-nums shrink-0">
                    {v.priceLabel || "-"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Kritik & saran terbaru
              </h3>
              <p className="text-[13px] text-light-on-surface-variant">
                {counts.suggestionsNew} belum dibaca
              </p>
            </div>
            <Link
              href="/admin/saran"
              className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-semibold"
            >
              Buka semua
            </Link>
          </div>
          {recentSuggestions.length === 0 ? (
            <p className="p-6 text-[13px] text-light-on-surface-variant">
              Belum ada masukan dari pengunjung.
            </p>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {recentSuggestions.map((s) => (
                <div key={s.id} className="p-4 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-light-on-surface truncate">
                      {s.senderName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        s.status === "new"
                          ? "bg-light-primary text-light-on-primary"
                          : "bg-light-surface-container text-light-on-surface-variant"
                      }`}
                    >
                      {s.status === "new" ? "Baru" : s.status === "read" ? "Dibaca" : "Selesai"}
                    </span>
                  </div>
                  <p className="text-[13px] text-light-on-surface-variant line-clamp-2">
                    {s.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
