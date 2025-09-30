import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// POST /api/DesignTeamAPI/get-confirmed-orders
// Body: { email: string }
export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    // 1️⃣ Validate designTeam user
    const [users] = await db.query(
      `SELECT id, email, type 
       FROM users 
       WHERE email = ? 
         AND type = 'designTeam' 
       LIMIT 1`,
      [email]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: "User not authorized or not designTeam" },
        { status: 403 }
      );
    }

    // 2️⃣ Fetch confirmed orders assigned to this user
    const [orders] = await db.query(
      `SELECT 
         id, 
         order_name, 
         customer_name,
         business_name,
         email,
         phone,
         product_name,
         product_image_url,
         logo_url,
         icon,
         order_status,
         captured_by,
         confirm_img
       FROM orders_shopify
       WHERE order_status = 'confirmed'
         AND captured_by = ?`,
      [email]
    );

    // 3️⃣ Return response
    return NextResponse.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    console.error("❌ get-confirmed-orders API error:", err);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
