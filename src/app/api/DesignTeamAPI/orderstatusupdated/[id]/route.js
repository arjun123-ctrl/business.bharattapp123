import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// PUT /api/updateOrderStatus/:id
export async function PUT(request, { params }) {
  const { id } = params;

  try {
    const [result] = await db.query(
      `UPDATE orders_shopify 
       SET order_status = 'completed'
       WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, id, status: "completed" });
  } catch (err) {
    console.error("❌ DB error:", err);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
