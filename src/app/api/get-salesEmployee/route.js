// app/api/get-salesEmployee/route.js
import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    // from UI
    const status = searchParams.get("status") || "any";
    const start = searchParams.get("start"); // ISO string
    const end = searchParams.get("end");     // ISO string

    // fallback window (so we still return something if user doesn’t select dates)
    const created_at_min = start ? new Date(start).toISOString() : "2000-01-01T00:00:00Z";
    const created_at_max = end ? new Date(end).toISOString() : new Date().toISOString();

    // all fields needed by UI math
    const FIELDS = [
      "id",
      "name",
      "order_number",
      "created_at",
      "tags",
      "total_price",
      "total_outstanding",
      "financial_status",
      "fulfillment_status",
      "cancelled_at",
      "currency",
    ].join(",");

    let orders = [];
    let nextUrl =
      `https://bharattapp.com/admin/api/2025-01/orders.json` +
      `?status=${encodeURIComponent(status)}` +
      `&created_at_min=${encodeURIComponent(created_at_min)}` +
      `&created_at_max=${encodeURIComponent(created_at_max)}` +
      `&limit=250` +
      `&fields=${encodeURIComponent(FIELDS)}`;

    do {
      const resp = await axios.get(nextUrl, {
        headers: {
          "X-Shopify-Access-Token": process.env.SHOPIFY_ACCESS_TOKEN,
          "Content-Type": "application/json",
        },
      });

      orders = orders.concat(resp.data?.orders || []);

      // Shopify REST pagination
      const link = resp.headers["link"];
      if (link && link.includes('rel="next"')) {
        const m = link.match(/<([^>]+)>; rel="next"/);
        nextUrl = m ? m[1] : null;
      } else {
        nextUrl = null;
      }
    } while (nextUrl);

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Shopify API error:", err.response?.data || err.message);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.response?.data || err.message },
      { status: 500 }
    );
  }
}
