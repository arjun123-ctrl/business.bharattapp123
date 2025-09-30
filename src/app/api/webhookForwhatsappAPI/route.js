import { NextResponse } from "next/server";

// ✅ GET - Webhook verification
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

// ✅ POST - Incoming messages
export async function POST(req) {
  try {
    const body = await req.json();
    console.log("📩 Incoming WhatsApp:", JSON.stringify(body, null, 2));

    const messages = body.entry?.[0]?.changes?.[0]?.value?.messages;
    if (messages) {
      for (const msg of messages) {
        if (msg.type === "text") {
          console.log("📝 Customer replied with text:", msg.text.body);
        } else if (msg.type === "image") {
          console.log("🖼️ Customer sent an image, media ID:", msg.image.id);
          // TODO: download image using WhatsApp Media API
        }
      }
    }

    return NextResponse.json({ status: "received" });
  } catch (err) {
    console.error("Webhook Error:", err);
    return new Response("Error", { status: 500 });
  }
}
