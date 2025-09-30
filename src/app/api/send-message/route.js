// /src/app/api/send-message/route.js
import { NextResponse } from "next/server";
import axios from "axios";

const PHONE_NUMBER_ID = "842484335606747";

export async function POST(req) {
  try {
    const {
      phone,              // this is the customer number ({{1}})
      templateName = "bharattapp_customize",
      language = "en_US",
      productName         // {{2}}
    } = await req.json();

    if (!phone) {
      return NextResponse.json({ error: "Missing 'phone' (customer number)" }, { status: 400 });
    }

    const token = process.env.WHATSAPP_TOKEN || "";
    if (!token) throw new Error("Missing WHATSAPP_TOKEN in env");

    const template = {
      name: templateName,
      language: { code: language },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: String(phone) },        // {{1}} -> customer number
            { type: "text", text: String(productName) }   // {{2}} -> product name
          ]
        },
        {
          type: "button",
          sub_type: "url",
          index: "0",
          parameters: [
            { type: "text", text: String(phone) }         // fills {{1}} in button URL
          ]
        }
      ]
    };

    const url = `https://graph.facebook.com/v22.0/${PHONE_NUMBER_ID}/messages`;
    const payload = {
      messaging_product: "whatsapp",
      to: phone,
      type: "template",
      template,
    };

    const { data } = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return NextResponse.json({ success: true, sent_template: templateName, data });
  } catch (err) {
    console.error("WhatsApp Send Error:", err.response?.data || err.message || err);
    return NextResponse.json(
      { error: "Failed to send message", detail: err.response?.data || err.message },
      { status: 500 }
    );
  }
}
