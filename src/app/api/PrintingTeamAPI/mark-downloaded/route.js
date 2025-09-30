import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// POST /api/PrintingTeamAPI/mark-downloaded
// Body: { orderIds: number[] }
export async function POST(req) {
  try {
    const { orderIds } = await req.json();
    if (!Array.isArray(orderIds) || orderIds.length === 0) {
      return NextResponse.json({ success: false, error: "orderIds[] required" }, { status: 400 });
    }

    const ph = orderIds.map(() => "?").join(",");

    // Save timestamp (server local time). If IST required, replace NOW() with:
    // CONVERT_TZ(UTC_TIMESTAMP(),'UTC','Asia/Kolkata')
    await db.query(
      `UPDATE nextjsdb.orders_shopify
       SET printing_downloaded_at = NOW()
       WHERE id IN (${ph})`,
      orderIds
    );

    // Return updated rows (for UI history table)
    const [updated] = await db.query(
      `SELECT id, customer_name, phone, product_name, printing_downloaded_at
         FROM nextjsdb.orders_shopify
        WHERE id IN (${ph})
        ORDER BY printing_downloaded_at DESC`,
      orderIds
    );

    return NextResponse.json({ success: true, updated });
  } catch (err) {
    console.error("❌ mark-downloaded error:", err);
    return NextResponse.json({ success: false, error: "update failed" }, { status: 500 });
  }
}
