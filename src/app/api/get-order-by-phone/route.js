// /src/app/api/get-order-by-phone/route.js
import { NextResponse } from "next/server";
import db from "@/app/lib/db"; // mysql2/promise connection pool

export async function POST(req) {
  try {
    const { phone } = await req.json();

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    // ✅ Query the DB for all orders with this phone
    const [rows] = await db.query(
      `SELECT 
        order_name,
        customer_name,
        phone,
        products,
        total_price,
        discount,
        payment_status,
        partially_paid_amount,
        fulfillment_status,
        created_at
      FROM nextjsdb.orders_shopify
      WHERE phone = ?`,
      [phone]
    );

    if (!rows.length) {
      return NextResponse.json(
        { message: "No orders found for this phone number" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      phone,
      orders: rows,
    });
  } catch (err) {
    console.error("❌ DB query error:", err.message);
    return NextResponse.json(
      { error: "Failed to fetch order details", detail: err.message },
      { status: 500 }
    );
  }
}
