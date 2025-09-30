import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

// minimal mime map (no extra deps)
const mimeByExt = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

function pickUrlFromAny(input, index) {
  // input may be a JSON string or a plain url string
  try {
    const parsed = JSON.parse(input);
    if (typeof parsed === "string") return parsed;

    if (Array.isArray(parsed)) {
      const i = Number.isInteger(+index) ? +index : 0;
      return String(parsed[i] || "");
    }

    if (parsed && typeof parsed === "object") {
      if (index !== undefined && parsed[index] != null) return String(parsed[index]);
      const firstKey = Object.keys(parsed).sort()[0];
      return String(parsed[firstKey] || "");
    }
  } catch {
    // not JSON, just return as-is
  }
  return input;
}

export async function GET(req) {
  try {
    const { searchParams, origin } = new URL(req.url);
    const raw = searchParams.get("url");
    const index = searchParams.get("index"); // optional

    if (!raw) {
      return NextResponse.json({ success: false, error: "url is required" }, { status: 400 });
    }

    let fileUrl = pickUrlFromAny(raw, index).trim();
    if (!fileUrl) {
      return NextResponse.json({ success: false, error: "No URL found in payload" }, { status: 400 });
    }

    // 1) Local public files like /uploads/logo/xxx.png -> read from filesystem
    if (fileUrl.startsWith("/")) {
      const rel = fileUrl.replace(/^\/+/, ""); // drop leading slash(es)
      const abs = path.join(process.cwd(), "public", rel);
      const buf = await fs.readFile(abs);
      const ext = path.extname(abs).toLowerCase();
      const ct = mimeByExt[ext] || "application/octet-stream";
      const name = path.basename(abs);

      return new NextResponse(buf, {
        headers: {
          "Content-Type": ct,
          "Content-Disposition": `attachment; filename="${name}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // 2) If it's not absolute, make it absolute using origin
    if (!/^https?:\/\//i.test(fileUrl)) {
      fileUrl = `${origin.replace(/\/$/, "")}/${fileUrl.replace(/^\/+/, "")}`;
    }

    // 3) Remote fetch (S3, CDN, etc.)
    const resp = await fetch(fileUrl, { cache: "no-store" });
    if (!resp.ok) {
      return NextResponse.json({ success: false, error: `Remote fetch failed (${resp.status})` }, { status: 502 });
    }

    const ct = resp.headers.get("content-type") || "application/octet-stream";
    const rawName = fileUrl.split("/").pop()?.split("?")[0] || "download";
    const arrayBuffer = await resp.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": ct,
        "Content-Disposition": `attachment; filename="${rawName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("download-logo error:", err);
    return NextResponse.json({ success: false, error: "Download failed" }, { status: 500 });
  }
}
