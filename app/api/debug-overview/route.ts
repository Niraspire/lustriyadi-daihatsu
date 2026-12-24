import { NextResponse } from "next/server";
import { getAdminOverviewData } from "@/lib/queries";
import { getSql } from "@/lib/db";
import { connection } from "next/server";

export async function GET() {
  await connection();
  const data = await getAdminOverviewData();
  const sql = getSql();
  const rawSummary = await sql`SELECT sales_month, units_sold FROM monthly_sales_summary ORDER BY sales_month DESC LIMIT 12`;
  const manual = rawSummary.map((r) => {
    const value = (r as Record<string, unknown>).sales_month;
    const converted =
      value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
    return {
      isDate: value instanceof Date,
      type: typeof value,
      iso: value instanceof Date ? value.toISOString() : String(value),
      converted,
      units: Number((r as Record<string, unknown>).units_sold ?? 0),
    };
  });
  return NextResponse.json({
    rawSummary,
    manual,
    monthlySales: data.monthlySales,
    unitsSoldTotal: data.unitsSoldTotal,
  });
}
