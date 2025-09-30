// src/app/api/auth/route.js
import { NextResponse } from "next/server";

const shopifyDomain = "bharattapp.com"; // ⚠️ use your-store.myshopify.com
const clientId = process.env.SHOPIFY_CLIENT_ID;
const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
const redirectUri = "https://bharattapp.com/api/auth/callback";

export async function GET(req) {
  const installUrl = `https://${shopifyDomain}/admin/oauth/authorize?client_id=${clientId}&scope=read_customers,read_orders&redirect_uri=${redirectUri}`;

  return NextResponse.redirect(installUrl);
}
