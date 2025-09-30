import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// POST /api/getConfirmedOrders
export async function POST(req) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    // 1. Check if user exists in users table with type = designTeam
    const [users] = await db.query(
      `SELECT id, email, type FROM users WHERE email = ? AND type = "designTeam" LIMIT 1`,
      [email]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: "User not found or not part of designTeam" },
        { status: 404 }
      );
    }

    // 2. Fetch all orders captured by this email
    const [orders] = await db.query(
      `SELECT * 
       FROM orders_shopify 
       WHERE captured_by = ? 
       ORDER BY created_at DESC`,
      [email]
    );

    return NextResponse.json({
      success: true,
      designTeamUser: users[0], // user info
      count: orders.length,
      orders,
    });
  } catch (err) {
    console.error("❌ API error:", err);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
