import db from "@/app/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { orderCode } = body; // 👈 4-digit order_name

    console.log("🔍 API Called with orderCode:", orderCode);

    if (!orderCode) {
      return NextResponse.json(
        { error: "Order code is required" },
        { status: 400 }
      );
    }

    // ✅ Select only existing columns
    const [rows] = await db.query(
      `SELECT 
         id,
         shopify_order_id,
         customer_id,
         order_name,
         customer_name,
         business_name,
         email,
         phone,
         product_name,
         product_image_url,
         total_price,
         discount,
         quantity,
         payment_status,
         partially_paid_amount,
         fulfillment_status,
         order_status,
         captured_by,
         created_at,
         icon,
         logo_url,
         tags,
         shipping_name,
         shipping_address1,
         shipping_address2,
         shipping_city,
         shipping_zip,
         shipping_province,
         shipping_country,
         shipping_province_code,
         shipping_country_code,
         shipping_lat,
         shipping_long
       FROM orders_shopify
       WHERE order_name = ?
       LIMIT 1`,
      [orderCode]
    );

    console.log("✅ Query Result:", rows);

    if (!rows.length) {
      console.warn("⚠️ No order found for:", orderCode);
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: rows[0] });
  } catch (err) {
    console.error("❌ Fetch Order By ID Error:", err.message);
    return NextResponse.json(
      { error: "Failed to fetch order", details: err.message },
      { status: 500 }
    );
  }
}
