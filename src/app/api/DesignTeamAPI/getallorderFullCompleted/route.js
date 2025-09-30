import db from "@/app/lib/db";
import { NextResponse } from "next/server";

// GET /api/DesignTeamAPI/getallorderFullCompleted?email=xxx
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "email is required" },
        { status: 400 }
      );
    }

    // 1️⃣ Get all active designers
    const [designers] = await db.query(
      `SELECT id, email FROM users WHERE type = "designTeam" AND active = 1 ORDER BY id ASC`
    );

    if (designers.length === 0) {
      return NextResponse.json(
        { success: false, error: "No designers available" },
        { status: 403 }
      );
    }

    // 2️⃣ Get unassigned completed orders
    const [unassigned] = await db.query(
      `SELECT id 
       FROM orders_shopify 
       WHERE order_status = "completed" 
         AND (captured_by IS NULL OR captured_by = '') 
       ORDER BY created_at ASC`
    );

    // 3️⃣ Round robin distribute
    if (unassigned.length > 0) {
      let updates = [];
      unassigned.forEach((order, idx) => {
        const designer = designers[idx % designers.length]; // round robin
        updates.push(db.query(
          `UPDATE orders_shopify SET captured_by = ? WHERE id = ?`,
          [designer.email, order.id]
        ));
      });
      await Promise.all(updates); // bulk update async
    }

    // 4️⃣ Now fetch orders for THIS designer
    const [myOrders] = await db.query(
      `SELECT * FROM orders_shopify 
       WHERE order_status = "completed" 
         AND captured_by = ?
       ORDER BY created_at DESC`,
      [email]
    );

    return NextResponse.json({
      success: true,
      designer: email,
      totalDesigners: designers.length,
      count: myOrders.length,
      orders: myOrders,
    });

  } catch (err) {
    console.error("❌ getallorderFullCompleted error:", err);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
