import { NextResponse } from "next/server";
import db from "@/app/lib/db";

export const runtime = "nodejs";

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, customer_name, business_name, phone, icon, logo_url } = body || {};
    if (!id) {
      return NextResponse.json({ success: false, error: "id is required" }, { status: 400 });
    }

    // Build dynamic update
    const fields = [];
    const params = [];

    if (typeof customer_name === "string") {
      fields.push("customer_name = ?");
      params.push(customer_name);
    }
    if (typeof business_name === "string") {
      fields.push("business_name = ?");
      params.push(business_name);
    }
    if (typeof phone === "string") {
      fields.push("phone = ?");
      params.push(phone);
    }
    if (icon !== undefined) {
      fields.push("icon = ?");
      params.push(JSON.stringify(icon || {}));
    }
    if (logo_url !== undefined) {
      fields.push("logo_url = ?");
      params.push(JSON.stringify(logo_url || {}));
    }

    if (!fields.length) {
      return NextResponse.json({ success: false, error: "No fields to update" }, { status: 400 });
    }

    const sql = `UPDATE orders_shopify SET ${fields.join(", ")} WHERE id = ? LIMIT 1`;
    params.push(id);

    await db.query(sql, params);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("update-order-fields error:", err);
    return NextResponse.json({ success: false, error: "Failed to update" }, { status: 500 });
  }
}
