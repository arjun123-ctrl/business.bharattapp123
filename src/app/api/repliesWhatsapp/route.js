import { NextResponse } from "next/server";
import { userReplies } from "../store/route";

// ✅ GET replies by phone number
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get("phone");

    console.log("📩 Replies GET called for:", phone);
    console.log("📦 Current userReplies:", userReplies);

    if (phone && userReplies[phone]) {
      return NextResponse.json({ phone, replies: userReplies[phone] });
    }

    return NextResponse.json({ error: "No replies found" }, { status: 404 });
  } catch (err) {
    console.error("Replies API Error:", err.message);
    return NextResponse.json({ error: "Failed to fetch replies" }, { status: 500 });
  }
}
