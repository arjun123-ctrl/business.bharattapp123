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

    // Validate SVG
    const name = (file.name || "").toLowerCase();
    const type = file.type || "";
    if (!(type === "image/svg+xml" || name.endsWith(".svg"))) {
      return NextResponse.json({ success: false, error: "Only .svg allowed" }, { status: 400 });
    }

    // Save file to /public/uploads/confirm
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploadDir = path.join(process.cwd(), "public", "uploads", "confirm");
    await fs.mkdir(uploadDir, { recursive: true });

    const safeOrder = String(orderId).replace(/[^\w-]/g, "");
    const safeIndex = String(productIndex).replace(/[^\d]/g, "");
    const filename = `${safeOrder}-${safeIndex}-${Date.now()}.svg`;
    const filepath = path.join(uploadDir, filename);
    await fs.writeFile(filepath, buffer);

    const url = `/uploads/confirm/${filename}`;

    // Replace in DB (works even if column is TEXT)
    const [rows] = await db.query("SELECT confirm_img FROM orders_shopify WHERE id = ? LIMIT 1", [orderId]);
    let obj = {};
    try {
      obj = rows?.[0]?.confirm_img ? JSON.parse(rows[0].confirm_img) : {};
    } catch {
      obj = {};
    }
    obj[safeIndex] = url;

    await db.query("UPDATE orders_shopify SET confirm_img = ? WHERE id = ? LIMIT 1", [
      JSON.stringify(obj),
      orderId,
    ]);

    return NextResponse.json({ success: true, url });
  } catch (err) {
    console.error("upload-confirm-img error:", err);
    return NextResponse.json({ success: false, error: "Failed to upload" }, { status: 500 });
  }
}
