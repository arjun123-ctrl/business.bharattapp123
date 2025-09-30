import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// GET /api/DesignTeamAPI/my-completed-orders?email=xyz
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  if (!email) {
    return NextResponse.json({ success: false, error: "email is required" }, { status: 400 });
  }

  const [ok] = await db.query(
    `SELECT 1 FROM users WHERE email=? AND type='designTeam' LIMIT 1`,
    [email]
  );
  if (!ok.length) {
    return NextResponse.json({ success: false, error: "Not a designTeam user" }, { status: 403 });
  }

  const [rows] = await db.query(
    `SELECT * FROM orders_shopify
     WHERE order_status='completed' AND captured_by=?
     ORDER BY created_at DESC`,
    [email]
  );
  return NextResponse.json({ success: true, count: rows.length, orders: rows });
}
