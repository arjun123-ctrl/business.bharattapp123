import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import db from "@/app/lib/db";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const orderId = form.get("orderId");
    const productIndex = form.get("productIndex");

    if (!file || !orderId || productIndex === null || productIndex === undefined) {
      return NextResponse.json({ success: false, error: "Missing fields" }, { status: 400 });
    }

    // allow common image types + svg
    const name = (file.name || "").toLowerCase();
    const type = (file.type || "").toLowerCase();
    const ok =
      type.startsWith("image/") ||
      name.endsWith(".png") ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg") ||
      name.endsWith(".webp") ||
      name.endsWith(".svg");
    if (!ok) {
      return NextResponse.json({ success: false, error: "Invalid image type" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadDir = path.join(process.cwd(), "public", "uploads", "logo");
    await fs.mkdir(uploadDir, { recursive: true });

    const safeOrder = String(orderId).replace(/[^\w-]/g, "");
    const safeIndex = String(productIndex).replace(/[^\d]/g, "");
    const ext = name.includes(".") ? name.split(".").pop() : "png";
    const filename = `${safeOrder}-${safeIndex}-${Date.now()}.${ext}`;
    const filepath = path.join(uploadDir, filename);

    await fs.writeFile(filepath, buffer);

    const url = `/uploads/logo/${filename}`;

    // Update DB (works even if column is TEXT)
    const [rows] = await db.query("SELECT logo_url FROM orders_shopify WHERE id = ? LIMIT 1", [orderId]);
    let obj = {};
    try {
      obj = rows?.[0]?.logo_url ? JSON.parse(rows[0].logo_url) : {};
    } catch {
      obj = {};
    }
    obj[safeIndex] = url;

    await db.query("UPDATE orders_shopify SET logo_url = ? WHERE id = ? LIMIT 1", [
      JSON.stringify(obj),
      orderId,
    ]);

    return NextResponse.json({ success: true, url });
  } catch (err) {
    console.error("upload-logo error:", err);
    return NextResponse.json({ success: false, error: "Failed to upload" }, { status: 500 });
  }
}
