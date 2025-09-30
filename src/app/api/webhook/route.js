import { NextResponse } from "next/server";
import { userReplies } from "../store/route";

// ✅ Webhook verification (GET)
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


export async function POST(req) {
  try {
    let body;
    try {
      body = await req.json();
    } catch (parseError) {
      console.error("❌ JSON Parse Error:", parseError);
      return new Response("Invalid JSON", { status: 400 });
    }

    console.log("📩 Incoming WhatsApp:", JSON.stringify(body, null, 2));

    // 🟢 Step 2: Validate structure
    if (!body.entry || !body.entry[0]?.changes) {
      console.error("❌ Invalid Payload Structure:", body);
      return new Response("Bad Request: Invalid Payload", { status: 400 });
    }

    const messages = body.entry?.[0]?.changes?.[0]?.value?.messages;
    if (messages) {
      for (const msg of messages) {
        try {
          const from = msg.from; // customer phone
          if (!userReplies[from]) userReplies[from] = [];

          if (msg.type === "text") {
            userReplies[from].push({
              type: "text",
              text: msg.text.body,
            });
          } else if (msg.type === "image") {
            if (!msg.image?.id) {
              throw new Error("Image message missing 'id'");
            }
            userReplies[from].push({
              type: "image",
              imageId: msg.image.id,
              mime_type: msg.image.mime_type,
            });
          } else {
            console.warn("⚠️ Unsupported message type:", msg.type);
          }
        } catch (msgError) {
          console.error("❌ Error processing message:", msg, msgError);
        }
      }

      console.log("📦 Updated userReplies:", JSON.stringify(userReplies, null, 2));
    } else {
      console.warn("⚠️ No messages found in payload:", body);
    }

    return NextResponse.json({ status: "received" });
  } catch (err) {
    // 🟢 Step 3: Catch-all error handler
    console.error("🔥 Webhook Fatal Error:", {
      message: err.message,
      stack: err.stack,
      cause: err.cause,
    });
    return new Response("Internal Server Error", { status: 500 });
  }
}