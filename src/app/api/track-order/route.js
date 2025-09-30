import { NextResponse } from "next/server";
import db from "@/app/lib/db";

/* ---------- Helpers ---------- */
const isBlank = (v) => {
  if (v == null) return true;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s === "" || s === "null" || s === "undefined";
  }
  return false;
};
const asValue = (v) => {
  if (typeof v !== "string") return v;
  const s = v.trim();
  try {
    if (
      (s.startsWith("{") && s.endsWith("}")) ||
      (s.startsWith("[") && s.endsWith("]")) ||
      (s.startsWith('"') && s.endsWith('"'))
    ) {
      return JSON.parse(s);
    }
  } catch {}
  return v;
};
const deepHas = (v) => {
  v = asValue(v);
  if (isBlank(v)) return false;
  if (Array.isArray(v)) return v.some((it) => deepHas(it));
  if (v && typeof v === "object") {
    const vals = Object.values(v);
    if (!vals.length) return false;
    return vals.some((x) => deepHas(x));
  }
  return !isBlank(v);
};

async function run(sql, params = []) {
  if (typeof db.query === "function") {
    const [rows] = await db.query(sql, params);
    return rows;
  }
  if (typeof db.execute === "function") {
    const [rows] = await db.execute(sql, params);
    return rows;
  }
  return await db(sql, params);
}

/* ---------- Route ---------- */
// POST /api/track-order  { orderCode: "1073" }
export async function POST(req) {
  try {
    const { orderCode } = await req.json();
    if (!orderCode || String(orderCode).length < 3) {
      return NextResponse.json(
        { success: false, message: "orderCode (last 4 digits) required" },
        { status: 400 }
      );
    }

    // ⚠️ updated_at HATA DIYA: sirf created_at + id se latest row
    const orders = await run(
      `SELECT *
         FROM nextjsdb.orders_shopify
        WHERE RIGHT(order_name, 4) = ?
        ORDER BY COALESCE(created_at, '1970-01-01') DESC,
                 id DESC
        LIMIT 1`,
      [String(orderCode)]
    );

    if (!orders?.length) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }
    const o = orders[0];

    // icon column kabhi 'icon' kabhi 'icons' ho sakta — dono handle
    const iconRaw = o.icon ?? o.icons;

    // ---- Rules you wanted ----
    const status = String(o.order_status || "").toLowerCase().trim();

    // 1) pending dikh raha ho to "Order Confirmed" DONE
    const orderConfirmed = !!status && [
      "pending","completed","picked","confirmed","dispatched","shipped","delivered"
    ].includes(status);

    // 2) Detail Filled = Business + Logo + Icon present
    const hasBusiness   = !isBlank(o.business_name);
    const hasLogo       = deepHas(o.logo_url);
    const hasIcons      = deepHas(iconRaw);
    const detailFilled  = hasBusiness && hasLogo && hasIcons;

    // 3) completed (ya aage) => User Created + Order Added
    const userCreated = ["completed","picked","confirmed","dispatched","shipped","delivered"].includes(status);

    // 4) picked (ya aage) => Order Picked
    const picked = ["picked","confirmed","dispatched","shipped","delivered"].includes(status);

    // 5) confirmed (ya aage) => Design Confirmed
    const designConfirmed = ["confirmed","dispatched","shipped","delivered"].includes(status);

    // 6) printing_downloaded_at me value => Printing
    const printing = deepHas(o.printing_downloaded_at);

    // 7) Dispatched (agar chahiye)
    const dispatched = ["dispatched","shipped","delivered"].includes(status);

    const steps = [
      { key: "order_confirmed",  label: "Order Confirmed",   done: orderConfirmed,
        hint: orderConfirmed ? `Status: ${o.order_status || "-"}` : "Awaiting status" },
      { key: "detail_filled",    label: "Detail Filled",     done: detailFilled,
        hint: detailFilled ? "Business, Logo, Icons ✅" : "Fill Business, Logo, Icons" },
      { key: "user_created",     label: "User Created + Order Added", done: userCreated,
        hint: userCreated ? "User creation stage completed" : "Pending completion" },
      { key: "order_picked",     label: "Order Picked",      done: picked,
        hint: picked ? "Picked by team" : "Not picked yet" },
      { key: "design_confirmed", label: "Design Confirmed",  done: designConfirmed,
        hint: designConfirmed ? "Design confirmed" : "Awaiting confirmation" },
      { key: "printing",         label: "Printing",          done: printing,
        hint: printing ? `Downloaded at: ${o.printing_downloaded_at}` : "Will start after design confirm" },
      { key: "dispatched",       label: "Dispatched",        done: dispatched,
        hint: dispatched ? `Status: ${o.order_status}` : "Not shipped yet" },
    ];

    // current step
    const lastDoneIndex = [...steps].reverse().findIndex((s) => s.done);
    const activeIndex =
      lastDoneIndex === -1 ? 0 : Math.min(steps.length - 1, steps.length - 1 - lastDoneIndex);
    const stepsWithState = steps.map((s, i) => ({
      ...s,
      state: s.done ? "done" : i === activeIndex ? "current" : "pending",
    }));

    const missing = [];
    if (!hasBusiness) missing.push("business_name");
    if (!hasLogo)     missing.push("logo_url");
    if (!hasIcons)    missing.push("icon");

    return NextResponse.json({
      success: true,
      code: String(orderCode),
      order_name: o.order_name,
      phone: o.phone,
      summary: { orderConfirmed, detailFilled, userCreated, picked, designConfirmed, printing, dispatched },
      steps: stepsWithState,
      raw: {
        order_status: o.order_status,
        printing_downloaded_at: o.printing_downloaded_at,
      },
      debug: { hasBusiness, hasLogo, hasIcons, missing },
    });
  } catch (e) {
    console.error("track-order error:", e);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
