// app/api/PrintingTeamAPI/generate-cdr/route.js
import { NextResponse } from "next/server";
import JSZip from "jszip"; // npm i jszip

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const revalidate = 0;

/** ---------- config ---------- */
// Prefer env; fallback to your public S3 bucket base
const CDN_ORIGIN = (
  process.env.UPLOADS_ORIGIN ||
  process.env.NEXT_PUBLIC_IMAGE_BASE ||
  "https://bharattapp-user-images.s3.ap-south-1.amazonaws.com"
).replace(/\/$/, "");

/** ---------- helpers ---------- */
const safe = (s) =>
  (String(s || "")
    .normalize("NFKD")
    .replace(/[^\w\s\-.+@]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 120)) || "file";

// prefer 10-digit, else the longest 6–13 digit chunk
function pickNumber(str) {
  if (!str) return undefined;
  const all = Array.from(String(str).matchAll(/\d{6,13}/g)).map((m) => m[0]);
  if (!all.length) return undefined;
  const ten = all.find((x) => x.length === 10);
  return ten || all.sort((a, b) => b.length - a.length)[0];
}

/** Make absolute URL for fetching on the server.
 *  - If absolute http(s) → return as-is
 *  - If '/uploads/confirm/...' or 'uploads/confirm/...' → prefix with CDN_ORIGIN
 *  - If 'confirm/...' → map to '/uploads/confirm/...', then prefix
 *  - If bare filename → map to '/uploads/confirm/<file>' then prefix
 *  - If generic 'uploads/...' (no leading slash) → add slash, then prefix
 */
function absolutize(u, reqOrigin) {
  if (!u || typeof u !== "string") return "";
  let s = u.trim().replace(/^"+|"+$/g, "");
  s = s.replace(/^https:(?!\/\/)/i, "https://").replace(/^http:(?!\/\/)/i, "http://");

  if (/^https?:\/\//i.test(s)) return s; // already absolute

  // plain filename -> /uploads/confirm/<file>
  const fileOnly = /^[A-Za-z0-9._-]+\.(svg|png|jpe?g|webp|gif)$/i;
  if (fileOnly.test(s)) s = `/uploads/confirm/${s}`;

  // normalize to actual S3 path
  if (/^confirm\//i.test(s)) s = `/uploads/${s}`;
  if (/^uploads\//i.test(s)) s = `/${s}`;

  // encode spaces/unicode
  s = encodeURI(s);

  const base = (CDN_ORIGIN || reqOrigin || "").replace(/\/$/, "");
  return base ? `${base}${s.startsWith("/") ? s : `/${s}`}` : s;
}

function toUrlArray(input, reqOrigin) {
  try {
    if (typeof input === "string") {
      const t = input.trim();
      const looksJson = t.startsWith("{") || t.startsWith("[");
      if (looksJson) return toUrlArray(JSON.parse(t), reqOrigin);
      const abs = absolutize(t, reqOrigin);
      return abs ? [abs] : [];
    }
    if (Array.isArray(input))
      return input.map((x) => absolutize(String(x), reqOrigin)).filter(Boolean);
    if (input && typeof input === "object") {
      return Object.values(input)
        .map((x) => absolutize(String(x), reqOrigin))
        .filter(Boolean);
    }
    return [];
  } catch {
    return [];
  }
}

/** ---------- POST ---------- */
export async function POST(req) {
  try {
    const { imgUrl, customerName, productName } = await req.json();
    const reqOrigin = req.nextUrl?.origin || "";

    const urls = toUrlArray(imgUrl, reqOrigin);
    if (urls.length === 0) {
      return NextResponse.json(
        { error: "imgUrl must be a valid URL string, list of URLs, or JSON string representing them." },
        { status: 400 }
      );
    }

    // filename base: <number>_<customer>_<product>
    const numFromUrls = urls.map((u) => pickNumber(u)).find(Boolean);
    const numFromNames = pickNumber(`${customerName || ""} ${productName || ""}`);
    const chosenNum = numFromUrls || numFromNames;

    const baseName = [chosenNum, safe(customerName || "order"), safe(productName || "art")]
      .filter(Boolean)
      .join("_");

    // SINGLE FILE → one .cdr
    if (urls.length === 1) {
      const u = urls[0];
      const r = await fetch(u);
      if (!r.ok) {
        console.error("[generate-cdr] fetch failed:", r.status, u);
        return NextResponse.json({ error: `Failed to fetch image (${r.status}) - ${u}` }, { status: 502 });
      }
      const buf = Buffer.from(await r.arrayBuffer());
      return new NextResponse(buf, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${baseName}.cdr"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // MULTI FILE → ZIP of .cdr files
    const zip = new JSZip();
    await Promise.all(
      urls.map(async (u, i) => {
        const r = await fetch(u);
        if (!r.ok) throw new Error(`Failed to fetch image at index ${i} (${r.status}) - ${u}`);
        const buf = Buffer.from(await r.arrayBuffer());
        zip.file(`${baseName}-${i + 1}.cdr`, buf);
      })
    );

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    return new NextResponse(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${baseName}-cdrs.zip"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("❌ generate-cdr error:", err);
    return NextResponse.json({ error: "Failed to generate file" }, { status: 500 });
  }
}
