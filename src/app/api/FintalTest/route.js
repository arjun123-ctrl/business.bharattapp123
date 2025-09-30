import { NextResponse } from "next/server";

async function fetchOrderPhone(orderId) {
  const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN; // use your-store.myshopify.com
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

  const url = `https://${shopDomain}/admin/api/2023-10/orders.json?name=%23${orderId}`;
  const res = await fetch(url, {
    headers: {
      "X-Shopify-Access-Token": accessToken,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));

  const order = data.orders?.[0];
  if (!order) return { phone: null, name: "Unknown" };

  const phone =
    order?.customer?.phone ||
    order?.customer?.default_address?.phone ||
    order?.shipping_address?.phone ||
    order?.billing_address?.phone ||
    null;

  const name =
    order?.customer?.first_name ||
    order?.shipping_address?.name ||
    "Unknown";

  return { phone, name };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      orderId,
      apiKey = "5c1092b0-2e94-4178-958a-2ec6bba67d65",
      campaignName = "CAMP_NAME",
      contactName = "Shopify user",
      templateVariables = ["Rishabh", "100% discount"],
      // optional: providerUrl  // << if you want to forward
    } = body;

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }

    const { phone, name } = await fetchOrderPhone(orderId);

    if (!phone) {
      return NextResponse.json(
        { error: "Phone not found for this order", orderId },
        { status: 404 }
      );
    }

    // ✅ Resolve placeholder here
    const payload = {
      apiKey,
      campaignName,
      whatsappNumber: phone,
      contactName,
      templateVariables,
      order: {
        id: String(orderId),
        phone,
        customer_name: name,
      },
    };

    // If you want to actually call WhatsApp provider from server:
    // if (providerUrl) {
    //   const r = await fetch(providerUrl, {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(payload),
    //   });
    //   const resp = await r.json().catch(() => ({}));
    //   return NextResponse.json({ sent: true, providerStatus: r.status, providerResponse: resp, payload });
    // }

    // Otherwise just return the final ready-to-send payload
    return NextResponse.json({ payload });
  } catch (err) {
    console.error("❌ send-by-order error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
