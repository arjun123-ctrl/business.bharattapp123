import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// POST /api/PrintingTeamAPI/get-confirmed-orders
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

    // Validate printingTeam user (optional, keep if you need)
    const [users] = await db.query(
      `SELECT id, email, type
         FROM users
         WHERE email = ?
           AND type = 'printingTeam'
           AND is_deleted = 0
           AND active = 1
         LIMIT 1`,
      [email]
    );
    if (!users || users.length === 0) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Not a printingTeam user" },
        { status: 403 }
      );
    }

    // Pending (not downloaded yet)
    const [pending] = await db.query(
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
         confirm_img,
         created_at,
         printing_downloaded_at
       FROM nextjsdb.orders_shopify
       WHERE order_status = 'confirmed'
         AND printing_downloaded_at IS NULL
       ORDER BY created_at DESC`
    );

    // Downloaded (history)
    const [downloaded] = await db.query(
      `SELECT 
         id,
         order_name,
         customer_name,
         business_name,
         email,
         phone,
         product_name,
         confirm_img,
         printing_downloaded_at
       FROM nextjsdb.orders_shopify
       WHERE order_status = 'confirmed'
         AND printing_downloaded_at IS NOT NULL
       ORDER BY printing_downloaded_at DESC
       LIMIT 500`
    );

    return NextResponse.json({
      success: true,
      pending,
      downloaded,
    });
  } catch (err) {
    console.error("❌ get-confirmed-orders error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch confirmed orders" },
      { status: 500 }
    );
  }
}
