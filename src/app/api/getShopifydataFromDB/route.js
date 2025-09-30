import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    // --- 1. Get cookies from request
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => {
        const [k, v] = c.trim().split("=");
        return [k, decodeURIComponent(v || "")];
      })
    );

    const email = cookies["operation_email"];

    if (!email) {
      return NextResponse.json(
        { error: "Unauthorized: No email in cookies" },
        { status: 403 }
      );
    }

    // --- 2. Check users table
    const [userRows] = await db.query(
      `SELECT * FROM users WHERE email = ? AND type = "operations" LIMIT 1`,
      [email]
    );

    if (userRows.length === 0) {
      return NextResponse.json(
        { error: "Unauthorized: Not a valid operations user" },
        { status: 403 }
      );
    }

    // --- 3. Fetch Shopify orders
    const [rows] = await db.query(
      `SELECT * FROM orders_shopify ORDER BY created_at DESC`
    );

    return NextResponse.json({ orders: rows });
  } catch (err) {
    console.error("❌ Fetch Orders Error:", err.message);
    return NextResponse.json(
      { error: "Failed to fetch orders", details: err.message },
      { status: 500 }
    );
  }
}
