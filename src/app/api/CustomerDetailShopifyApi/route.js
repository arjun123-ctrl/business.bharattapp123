import { NextResponse } from "next/server";
import axios from "axios";

// Normalize shop domain to myshopify.com if someone passed just the name
function normalizeShop(shop) {
  if (!shop) return "";
  const s = shop.trim();
  if (s.endsWith(".myshopify.com")) return s;
  if (s.includes(".")) return s; // already a domain
  return `${s}.myshopify.com`;
}

export async function GET(req) {
  try {
    const shopRaw = process.env.SHOPIFY_SHOP;            // e.g. bharattapp or bharattapp.myshopify.com
    const shop = normalizeShop(shopRaw);
    if (!shop) {
      return NextResponse.json({ error: "Missing SHOPIFY_SHOP" }, { status: 500 });
    }

    // Preferred path: permanent Admin API token (shpat_...)
    let accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

    if (!accessToken) {
      // Fallback: OAuth refresh_token flow (Partner app installed on the store)
      const clientId = process.env.SHOPIFY_CLIENT_ID;
      const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
      const refreshToken = process.env.SHOPIFY_REFRESH_TOKEN;

      if (!clientId || !clientSecret || !refreshToken) {
        return NextResponse.json(
          {
            error:
              "Missing credentials. Provide SHOPIFY_ACCESS_TOKEN (preferred) OR SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET, SHOPIFY_REFRESH_TOKEN.",
          },
          { status: 500 }
        );
      }

      // ✅ Shopify expects form-encoded body here (NOT JSON)
      const form = new URLSearchParams();
      form.append("grant_type", "refresh_token");
      form.append("client_id", clientId);
      form.append("client_secret", clientSecret);
      form.append("refresh_token", refreshToken);

      const tokenResp = await axios.post(
        "https://accounts.shopify.com/oauth/token",
        form.toString(),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      accessToken = tokenResp.data?.access_token;
      if (!accessToken) throw new Error("Failed to obtain access token from refresh token");
    }

    // Optional filters (?id, ?email, ?phone, ?limit)
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const email = searchParams.get("email");
    const phone = searchParams.get("phone");
    const limit = Number(searchParams.get("limit") || 50);

    let url;
    if (id) {
      url = `https://${shop}/admin/api/2024-10/customers/${id}.json`;
    } else if (email || phone) {
      const terms = [];
      if (email) terms.push(`email:${email}`);
      if (phone) terms.push(`phone:${phone}`);
      const q = encodeURIComponent(terms.join(" "));
      url = `https://${shop}/admin/api/2024-10/customers/search.json?limit=${limit}&query=${q}`;
    } else {
      url = `https://${shop}/admin/api/2024-10/customers.json?limit=${limit}`;
    }

    const { data, headers } = await axios.get(url, {
      headers: {
        "X-Shopify-Access-Token": accessToken,
        "Content-Type": "application/json",
      },
    });

    return NextResponse.json({ success: true, data, link: headers?.link || null });
  } catch (err) {
    const details = err?.response?.data || err.message;
    console.error("❌ Shopify API error:", details);
    return NextResponse.json(
      { error: "Failed to fetch customers", details },
      { status: 500 }
    );
  }
}
