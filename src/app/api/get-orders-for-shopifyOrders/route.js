import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(req) {
  try {
    // ✅ Use myshopify.com domain, not custom domain
    const SHOP = "bharattapp.com";
    const TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;

    if (!TOKEN) {
      return NextResponse.json(
        { error: "Missing SHOPIFY_ACCESS_TOKEN env" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date");

    const CREATED_AT_MIN = startDate || "2024-12-02T00:00:00+05:30";

    let url =
      `https://${SHOP}/admin/api/2024-10/orders.json` +
      `?status=any&limit=250&order=created_at%20asc` +
      `&created_at_min=${encodeURIComponent(CREATED_AT_MIN)}`;

    if (endDate) {
      url += `&created_at_max=${encodeURIComponent(endDate)}`;
    }

    const all = [];
    while (url) {
      const resp = await axios.get(url, {
        headers: {
          "X-Shopify-Access-Token": TOKEN,
          "Content-Type": "application/json",
        },
      });

      all.push(...(resp.data?.orders || []));

      // pagination
      const link = resp.headers?.link || resp.headers?.Link;
      url =
        link && link.includes('rel="next"')
          ? link.match(/<([^>]+)>; rel="next"/)?.[1]
          : null;
    }

    return NextResponse.json({
      from: CREATED_AT_MIN,
      to: endDate || "now",
      fetched_from_shopify: all.length,
      orders: all,
    });
  } catch (err) {
    console.error("❌ Fetch error:", err?.response?.data || err.message);
    return NextResponse.json(
      {
        error: "Failed to fetch orders",
        details: err?.response?.data || err.message,
      },
      { status: 500 }
    );
  }
}
