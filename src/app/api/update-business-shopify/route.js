import { NextResponse } from "next/server";
import db from "@/app/lib/db"; // ✅ use your existing db pool/connection

export async function POST(req) {
  try {
    const body = await req.json();
    const { orderId, businessName, icons } = body;

    if (!orderId || !businessName || !icons) {
      return NextResponse.json(
        { success: false, message: "orderId, businessName, and icons are required" },
        { status: 400 }
      );
    }

    // Update order with business name & icons
    const [result] = await db.execute(
      `UPDATE orders_shopify 
       SET business_name = ?, icon = ? 
       WHERE order_name = ?`,
      [businessName, JSON.stringify(icons), orderId]
    );

    return NextResponse.json({
      success: true,
      message: "Business name & icons updated successfully",
      result,
    });
  } catch (error) {
    console.error("Update API Error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong", error: error.message },
      { status: 500 }
    );
  }
}
