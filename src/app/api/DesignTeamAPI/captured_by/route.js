import db from "@/app/lib/db";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, email } = body;

    if (!id || !email) {
      return NextResponse.json(
        { error: "id and email are required" },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      `UPDATE orders_shopify SET captured_by=? WHERE id=?`,
      [email, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Captured_by updated successfully",
    });
  } catch (err) {
    console.error("❌ DB update error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
