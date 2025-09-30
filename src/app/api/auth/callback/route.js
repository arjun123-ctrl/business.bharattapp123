// src/app/api/auth/callback/route.js
import { NextResponse } from "next/server";

const shopifyDomain = "bharattapp.com"; // ⚠️ use your-store.myshopify.com
const clientId = process.env.SHOPIFY_CLIENT_ID;
const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const shop = searchParams.get("shop");

  if (!code || !shop) {
    return NextResponse.json({ error: "Missing code or shop" }, { status: 400 });
  }

  // Exchange code for access token
  const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  });

  const data = await tokenResponse.json();

  if (!data.access_token) {
    return NextResponse.json({ error: "Failed to get access token", details: data }, { status: 400 });
  }

  // ✅ Store access_token securely (DB or env)
  console.log("Shopify Access Token:", data.access_token);

  return NextResponse.json({ success: true, accessToken: data.access_token });
}
