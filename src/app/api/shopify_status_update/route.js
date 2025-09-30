// /src/app/api/shopify_status_update/route.js
import db from "@/app/lib/db";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    const body = await req.json();
    const {
      id,
      order_status,
      confirm_img,
      customer_name,
      business_name,
      phone,
      icon,
      icons,
      logo_url,
      printing_downloaded_at,
    } = body;

    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    const fields = [];
    const params = [];

    if (order_status !== undefined) { fields.push("order_status = ?"); params.push(order_status); }
    if (confirm_img !== undefined)  { fields.push("confirm_img = ?");   params.push(confirm_img ? JSON.stringify(confirm_img) : null); }
    if (typeof customer_name === "string") { fields.push("customer_name = ?"); params.push(customer_name); }
    if (typeof business_name === "string") { fields.push("business_name = ?"); params.push(business_name); }
    if (typeof phone === "string")         { fields.push("phone = ?");         params.push(phone); }

    const iconValue = icon !== undefined ? icon : (icons !== undefined ? icons : undefined);
    if (iconValue !== undefined) { fields.push("icon = ?"); params.push(JSON.stringify(iconValue || {})); }

    if (logo_url !== undefined) { fields.push("logo_url = ?"); params.push(JSON.stringify(logo_url || {})); }
    if (printing_downloaded_at !== undefined) { fields.push("printing_downloaded_at = ?"); params.push(printing_downloaded_at || null); }

    if (!fields.length) return NextResponse.json({ error: "No fields to update" }, { status: 400 });

    const sql = `UPDATE orders_shopify SET ${fields.join(", ")} WHERE id = ? LIMIT 1`;
    params.push(id);

    const [result] = await db.query(sql, params);
    if (result.affectedRows === 0) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("❌ DB update error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
