// POST /api/DesignTeamAPI/pick
import db from "@/app/lib/db";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { id, email } = await request.json();

    if (!id || !email) {
      return NextResponse.json(
        { success: false, error: "id and email are required" },
        { status: 400 }
      );
    }

    // 1) Check if user is a designer
    const [users] = await db.query(
      `SELECT id, email, type FROM users WHERE email = ? AND type = 'designTeam' LIMIT 1`,
      [email]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: "Not allowed: user is not designTeam" },
        { status: 403 }
      );
    }

    const captureValue = users[0].email;

    // 2) First try: update only if unassigned
    let [result] = await db.query(
      `
      UPDATE orders_shopify
         SET order_status = 'picked',
             captured_by = ?
       WHERE id = ?
         AND (captured_by IS NULL OR captured_by = '')
      `,
      [captureValue, id]
    );

    // 3) If no row updated, check if already assigned to same designer
    if (result.affectedRows === 0) {
      [result] = await db.query(
        `
        UPDATE orders_shopify
           SET order_status = 'picked'
         WHERE id = ?
           AND captured_by = ?
        `,
        [id, captureValue]
      );
    }

    if (result.affectedRows === 1) {
      return NextResponse.json({
        success: true,
        id,
        status: "picked",
        captured_by: captureValue,
        message: "Order picked successfully",
      });
    }

    // 4) Otherwise fetch who captured
    const [[row]] = await db.query(
      `SELECT captured_by, order_status FROM orders_shopify WHERE id = ? LIMIT 1`,
      [id]
    );

    if (!row) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    if (row.captured_by === captureValue) {
      return NextResponse.json({
        success: true,
        id,
        status: row.order_status,
        captured_by: captureValue,
        message: "Already picked by you",
      });
    }

    return NextResponse.json(
      {
        success: false,
        reason: "already_picked",
        id,
        status: row.order_status,
        captured_by: row.captured_by,
        error: `Someone else already picked this order (${row.captured_by}).`,
      },
      { status: 409 }
    );
  } catch (err) {
    console.error("❌ pick API error:", err);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
