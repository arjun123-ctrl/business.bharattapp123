// src/app/api/update-order/route.js
import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, customer_name, phone, icon } = body; // ✅ Added platforms

    if (!id) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    // ✅ Update query
    const [result] = await db.query(
      `UPDATE orders_shopify 
       SET customer_name = ?, phone = ?, icon = ?
       WHERE id = ?`,
      [customer_name, phone, icon, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Order not found or not updated" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Order updated successfully ✅",
      updated: { id, customer_name, phone, icon },
    });
  } catch (err) {
    console.error("❌ Update Error:", err.message);
    return NextResponse.json(
      { error: "Failed to update order", details: err.message },
      { status: 500 }
    );
  }
}
