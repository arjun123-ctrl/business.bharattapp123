import { NextResponse } from "next/server";
import db from "../../lib/db"; // Adjust this path based on your DB connection file

export async function POST(req) {
  try {
    const body = await req.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: "Missing URL" }, { status: 400 });
    }

    const [rows] = await db.execute(
      `SELECT user_id, product_id, redirect_url, app_name 
       FROM urls 
       WHERE url = ? AND is_deleted = 0 AND active = 1`,
      [url]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "No matching record found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
