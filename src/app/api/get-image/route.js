import { NextResponse } from "next/server";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const imageId = searchParams.get("id");

  if (!imageId) {
    return NextResponse.json({ error: "Missing imageId" }, { status: 400 });
  }

  try {
    // Step 1: Get media metadata
    const metaRes = await fetch(`https://graph.facebook.com/v20.0/${imageId}`, {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
      },
    });

    if (!metaRes.ok) {
      throw new Error("Failed to fetch image metadata");
    }

    const meta = await metaRes.json();

    if (!meta.url) {
      return NextResponse.json({ error: "No image URL returned" }, { status: 500 });
    }

    // Step 2: Fetch actual image using the same token
    const imgRes = await fetch(meta.url, {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
      },
    });

    if (!imgRes.ok) {
      throw new Error("Failed to fetch actual image from Graph API");
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const buffer = await imgRes.arrayBuffer();

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="whatsapp_image_${imageId}.jpg"`,
      },
    });
  } catch (err) {
    console.error("Image Fetch Error:", err);
    return NextResponse.json({ error: "Failed to fetch image" }, { status: 500 });
  }
}
