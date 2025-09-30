// app/(your-route)/CustomerOrderDetail.jsx
"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";

/* =========================================================================
   helpers + constants shared by page and components
   ========================================================================= */
export const CATALOG = [
  { name: "NFC Digital Business Card", icons: 0 },
  { name: "Black Metal Card", icons: 0 },
  { name: "Instagram Social Media NFC Card", icons: 0 },
  { name: "Youtube Subscribe NFC Card", icons: 0 },
  { name: "Facebook Social Media NFC QR Card", icons: 0 },
  { name: "4 QR Digital Frosted Standee", icons: 4 },
  { name: "3-in-1 Multi Colour QR Standee with Payment QR", icons: 4 },
  { name: "3 QR Digital Frosted Colour Standee", icons: 3 },
  { name: "4x6 Size 1 Qr Frosted Standee", icons: 1 },
  { name: "7 QR Round Edge Standee", icons: 7 },
  { name: "2 QR Tooth Shaped Red Colour Standee", icons: 2 },
  { name: "3-in-1 Double side White Standee", icons: 4 },
  { name: "3-in-1 Digital QR NFC Standee", icons: 4 },
  { name: "7 QR Smart Premium Standee", icons: 7 },
  { name: "2 Frosted Standee Bundle - Google + Instagram + Payment", icons: 3 },
  { name: "10 Google Review NFC Card Bundle", icons: 1 },
  { name: "5 Google Review NFC Card Bundle", icons: 1 },
  { name: "Google Review NFC Card", icons: 1 },
  { name: "Custom 4 QR Standees", icons: 4 },
  { name: "4-in-1 Black Horizontal Standee with Payment QR", icons: 5 },
  { name: "3 QR Vertical Digital Standee", icons: 3 },
  { name: "4 QR Black Colour Vertical Standee", icons: 4 },
  { name: "2 QR White Colour Standee", icons: 2 },
  { name: "2 QR Green Colour Standee", icons: 2 },
  { name: "2 QR Frosted Colour Standee", icons: 2 },
  { name: "Blue Colour 3 QR Standee", icons: 3 },
  { name: "2 QR Black Colour Standee", icons: 2 },
  { name: "3-in-1 Blue Colour QR Standee with Payment QR", icons: 4 },
  { name: "3-in-1 White Colour QR Standee with Payment QR", icons: 4 },
  { name: "Black Colour 4 QR Digital Standee", icons: 4 },
  { name: "3-in-1 Golden Frosted QR Standee with Payment QR", icons: 4 },
  { name: "3 QR Black Colour Stand", icons: 3 },
  { name: "1 QR Digital Google Standee", icons: 1 },
  { name: "2 QR Digital Frosted Colour Standee", icons: 2 },
  { name: "2 QR Premium Standee Black Cutout", icons: 2 },
  { name: "6QR Premium Standee", icons: 6 },
  { name: "5QR Premium Standee - Landscape", icons: 5 },
  { name: "Google reviews PVC QR Code Standee", icons: 1 },
  { name: "4 QR Digital Vertical Standee", icons: 4 },
  { name: "3 QR Round Shape Vertical Standee", icons: 3 },
  { name: "2-in-1 QR Horizontal Standee with Payment QR", icons: 3 },
  { name: "Smart NFC 2 QR Table Top Standee - Icon Edition", icons: 2 },
  { name: "1 QR Smart Google Review Standee", icons: 1 },
  { name: "4 QR Premium Horizontal Standee", icons: 4 },
  { name: "1 QR Smart Payment Standee", icons: 1 },
];

// short list you’re using in UI
export const ALL_ICONS = [
  "Google",
  "Instagram",
  "Facebook",
  "WhatsApp",
  "YouTube",
  "Twitter",
  "UPI",
  "Other",
];

/* ======= helpers (keep behavior the same; only fix qty parsing) ======= */
// Use catalog above for icon-count mapping:
const CATALOG_MAP = new Map(
  CATALOG.map((p) => [p.name.toLowerCase().trim(), p.icons])
);

const DEFAULT_APPS = [
  "Google",
  "Instagram",
  "YouTube",
  "Facebook",
  "Twitter",
  "₹ Rupees",
  "Website",
  "Telegram",
  "LinkedIn",
  "WhatsApp",
];

const normalizePhone = (p) => {
  if (!p) return "";
  let c = p.replace(/\D/g, "");
  if (c.startsWith("91") && c.length > 10) c = c.substring(2);
  return c;
};

const formatDateToMySQL = (s) => {
  if (!s) return null;
  const d = new Date(s);
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(
    d.getHours()
  )}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
};

const splitProductNames = (n) =>
  !n || typeof n !== "string"
    ? []
    : n
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

const getIconsCount = (name, arr) => {
  if (name) {
    const cat = CATALOG_MAP.get(name.toLowerCase().trim());
    if (typeof cat === "number") return cat;
    const m = name.match(/(\d+)\s*qr/i);
    if (m) return +m[1];
  }
  return Array.isArray(arr) && arr.length ? arr.length : 1;
};

const isHorizontal = (n) =>
  !!n &&
  (n.toLowerCase().includes("horizontal") ||
    n.toLowerCase().includes("landscape"));
const looksLikeStandee = (n) =>
  !!n &&
  (n.toLowerCase().includes("standee") || n.toLowerCase().includes("stand"));

const inferTypeFromName = (name, cnt) => {
  const s = (name || "").toLowerCase();
  if (s.includes("business card")) return "business";
  if (
    s.includes("nfc card") ||
    (s.includes("card") && !s.includes("business card"))
  )
    return s.includes("2 qr") ? "vcard2" : "vcard";

  const c = Math.max(1, Math.min(cnt || 1, 9));
  if (looksLikeStandee(name) || s.includes("qr"))
    return isHorizontal(name) ? `standee${c}h` : `standee${c}`;

  return isHorizontal(name) ? `standee${c}h` : `standee${c}`;
};

const parseIconGroups = (iconField, n) => {
  const empty = Array.from({ length: n }, () => []);
  if (!iconField) return empty;

  let parsed;
  try {
    parsed = typeof iconField === "string" ? JSON.parse(iconField) : iconField;
  } catch {
    return empty;
  }

  if (Array.isArray(parsed) && parsed.every((x) => Array.isArray(x))) {
    const g = parsed.slice(0, n);
    while (g.length < n) g.push([]);
    return g;
  }

  if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
    if (n <= 1) return [parsed];
    const g = [parsed];
    while (g.length < n) g.push([]);
    return g;
  }

  return empty;
};

const safeParseIcons = (f) => {
  try {
    return typeof f === "string" ? JSON.parse(f) : f || [];
  } catch {
    return [];
  }
};

/* ---- ONLY CHANGE (from before): safer quantity inference ---- */
const inferQuantityFromName = (n) => {
  if (!n) return 1;
  if (/\b\d+\s*[- ]?in\s*[- ]?\d+\b/i.test(n)) return 1; // ignore 3-in-1 style
  const m1 = n.match(/(\d+)\s*(?:x|×)\s*(?:pack|bundle)/i);
  if (m1) return +m1[1];
  const m2 = n.match(/^\s*(\d+)\b(?!\s*qr\b)/i);
  if (m2) return +m2[1];
  return 1;
};

const getQty = (order, name) => {
  const q = Number(order?.quantity);
  return Number.isFinite(q) && q > 0 ? q : inferQuantityFromName(name);
};

/* Utility: read file as dataURL (preview/storage) */
const readFileAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result || "");
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });

/* Create an empty icon slot draft */
const makeEmptyIconDraft = () => ({
  app_name: "", // one of ALL_ICONS or "Other"
  product_name: "", // "<name>-QR" (auto)
  original_icon: "", // raw
  custom_name: "", // when app_name === "Other"
  upi_image_data: "", // base64 when app_name === "UPI"
});

/* ---- Build products array exactly like before (creation flow unchanged) ---- */
function generateProductsFromOrder(order) {
  const names = splitProductNames(order?.product_name);

  if (!names.length) {
    const icons = safeParseIcons(order?.icon);
    const cnt = getIconsCount(order?.product_name, icons);
    return [
      {
        type: inferTypeFromName(order?.product_name, cnt),
        product_name:
          order?.product_name ||
          `${order?.customer_name || "Customer"}-Custom Product`,
        quantity: getQty(order, order?.product_name),
        apps: (icons || []).map((icon) => ({
          app_name: DEFAULT_APPS.includes(icon) ? icon : "Other",
          product_name: `${Array.isArray(icon) ? icon.join(",") : icon}-QR`,
          original_icon: icon,
          custom_name: "",
          upi_image_data: "",
        })),
        logo_data: "",
      },
    ];
  }

  const groups = parseIconGroups(order?.icon, names.length);
  return names.map((name, i) => ({
    type: inferTypeFromName(name, getIconsCount(name, groups[i] || [])),
    product_name: name,
    quantity: getQty(order, name),
    apps: (groups[i] || []).map((icon) => ({
      app_name: DEFAULT_APPS.includes(icon) ? icon : "Other",
      product_name: `${Array.isArray(icon) ? icon.join(",") : icon}-QR`,
      original_icon: icon,
      custom_name: "",
      upi_image_data: "",
    })),
    logo_data: "",
  }));
}

/* =========================================================================
   PAGE (unchanged flow/UI; only qty fix above) + Editing UI for icons & logo
   ========================================================================= */
export default function CustomerOrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [userExist, setUserExist] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [mounted, setMounted] = useState(false);

  // NEW: editable business name (hidden until Edit clicked)
  const [businessName, setBusinessName] = useState("");
  const [editingBusiness, setEditingBusiness] = useState(false);
  const [savingBusiness, setSavingBusiness] = useState(false);
  const [bizMsg, setBizMsg] = useState("");

  // NEW: feedback for product modal save -> completion
  const [editSaving, setEditSaving] = useState(false);

  // edit state
  const [editIndex, setEditIndex] = useState(-1);
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 40);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/get-order-by-id", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderCode: orderId }),
        });
        const data = await res.json();
        if (data.order) {
          setOrder(data.order);
          setProducts(generateProductsFromOrder(data.order));
          setBusinessName(data.order.business_name || "");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) return <p className="px-6 py-10 text-center">Loading…</p>;
  if (!order)
    return <p className="px-6 py-10 text-center">❌ Order not found</p>;

  const total = Number(order?.total_price || 0);
  const partial = Number(order?.partially_paid_amount || 0);
  const paid = Math.max(0, total - partial);
  const created = order?.created_at ? new Date(order.created_at) : null;
  const passwordPreview = order?.order_name
    ? order.order_name.replace(/\D/g, "").slice(-4)
    : "0000";

  async function handleAddAutomatically() {
    if (!order) return;
    setProcessing(true);
    setMessage("");
    try {
      const phone = normalizePhone(order.phone);
      if (!phone) {
        setMessage("❌ No valid phone number found.");
        return;
      }

      // Check user
      const chk = await fetch("/api/check-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: phone }),
      });
      const exist = await chk.json();

      // If exists → show popup (unchanged)
      if (exist?.userid) {
        setUserExist(exist);
        setShowPopup(true);
        return;
      }

      // Create user + order (uses editable businessName)
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: order.customer_name,
          email: phone,
          password: passwordPreview,
          business_name: (businessName || "").trim(),
          products,
          orderDate: formatDateToMySQL(order.created_at),
          orderSource: "Shopify",
          operation_name: "Shopify Import",
          total_amount: order.total_price,
          pending_amount: order.partially_paid_amount || 0,
          paid_amount: order.total_price - (order.partially_paid_amount || 0),
          delivery_address:
            order.shipping_address1 ||
            order.shipping_address2 ||
            order.shipping_city ||
            "—",
        }),
      });
      if (!res.ok) throw new Error("User + Order creation failed");
      const d = await res.json();
      setMessage(`🎉 Synced successfully (User ID: ${d.id})`);
    } catch (e) {
      setMessage("❌ Error: " + e.message);
    } finally {
      setProcessing(false);
    }
  }

  async function handleCreateOrderForExisting() {
    try {
      const userId = parseInt(userExist.userid, 10);
      await axios.post("/api/get-orders", {
        userId,
        business_name: (businessName || "").trim(),
        orderDate: formatDateToMySQL(order.created_at),
        orderSource: "Shopify",
        paid_amount: paid,
        total_amount: total,
        pending_amount: partial,
        delivery_address:
          order.shipping_address1 ||
          order.shipping_address2 ||
          order.shipping_city ||
          "—",
        products,
        name: order.customer_name,
        operation_name: "Shopify Import",
      });
      setMessage(`📦 New order created for existing user (User ID: ${userId})`);
      setShowPopup(false);
    } catch {
      setMessage("❌ Failed to create order for existing user.");
    }
  }

  /* ---------------- Save Business Name + mark completed (uses your PUT API) --------------- */
  async function saveBusinessAndComplete() {
    if (!order?.id) return;
    const newName = (businessName || "").trim();
    if (!newName) {
      setBizMsg("❌ Please enter a business name.");
      return;
    }

    setSavingBusiness(true);
    setBizMsg("");
    try {
      const res = await fetch("/api/shopify_status_update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: order.id,
          business_name: newName,
          order_status: "completed",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Update failed");

      // Reflect locally
      setOrder((prev) => ({
        ...prev,
        business_name: newName,
        order_status: "completed",
      }));
      setEditingBusiness(false);
      setBizMsg("✅ Saved. Order marked as completed.");
    } catch (e) {
      setBizMsg("❌ " + e.message);
    } finally {
      setSavingBusiness(false);
    }
  }

  /* -------------------------- Edit product handlers -------------------------- */
  const openEdit = (idx) => {
    const p = products[idx];
    if (!p) return;

    const slots = Math.max(0, getIconsCount(p.product_name, p.apps));
    const existing = Array.isArray(p.apps) ? p.apps : [];
    const draftApps = Array.from({ length: slots }, (_, i) => {
      const src = existing[i];
      if (!src) return makeEmptyIconDraft();
      return {
        app_name: src.app_name || "",
        product_name: src.product_name || "",
        original_icon: src.original_icon || "",
        custom_name: src.custom_name || "",
        upi_image_data: src.upi_image_data || "",
      };
    });

    setDraft({
      type: p.type,
      product_name: p.product_name,
      quantity: p.quantity,
      apps: draftApps,
      logo_data: p.logo_data || "",
    });
    setEditIndex(idx);
  };

  const closeEdit = () => {
    setEditIndex(-1);
    setDraft(null);
  };

  const setDraftField = (field, value) =>
    setDraft((d) => ({ ...(d || {}), [field]: value }));

  const setDraftApp = (i, updater) =>
    setDraft((d) => {
      const next = { ...(d || {}) };
      const arr = [...(next.apps || [])];
      arr[i] = { ...(arr[i] || makeEmptyIconDraft()), ...updater };
      next.apps = arr;
      return next;
    });

  const handleAppSelect = (i, value) => {
    const base = {
      app_name: value,
      original_icon: value === "Other" ? "" : value,
    };
    if (value === "Other") {
      setDraftApp(i, {
        ...base,
        custom_name: "",
        product_name: "",
        upi_image_data: "",
      });
    } else if (value === "UPI") {
      setDraftApp(i, {
        ...base,
        custom_name: "",
        product_name: "UPI-QR",
        upi_image_data: "",
      });
    } else {
      setDraftApp(i, {
        ...base,
        custom_name: "",
        product_name: `${value}-QR`,
        upi_image_data: "",
      });
    }
  };

  const handleCustomName = (i, text) => {
    setDraftApp(i, {
      custom_name: text,
      product_name: text ? `${text}-QR` : "",
      original_icon: text || "Other",
    });
  };

  const handleUPIImage = async (i, file) => {
    const dataUrl = await readFileAsDataURL(file);
    setDraftApp(i, { upi_image_data: dataUrl || "" });
  };

  const handleProductLogo = async (file) => {
    const dataUrl = await readFileAsDataURL(file);
    setDraftField("logo_data", dataUrl || "");
  };

  /* SAVE product edits + mark order completed using your PUT API */


const saveEdit = async () => {
  if (editIndex < 0 || !draft) return;


  const finalApps = (draft.apps || [])
    .map((a) => {
      const name = a.app_name === "Other"
        ? (a.custom_name || "").trim()
        : (a.app_name || "").trim();
      if (!name) return null;

      return {
        app_name: a.app_name || "Other",
        product_name:
          (a.product_name && a.product_name.trim()) ||
          (name ? `${name}-QR` : "QR"),
        original_icon: a.app_name === "Other" ? name : (a.original_icon || name),
        custom_name: a.app_name === "Other" ? name : "",
        
        upi_image_data: a.app_name === "UPI" ? (a.upi_image_data || "") : "",
      };
    })
    .filter(Boolean); 

  
  setProducts((prev) => {
    const next = [...prev];
    const current = next[editIndex] || {};
    next[editIndex] = {
      ...current,
      apps: finalApps,
      logo_data: draft.logo_data || "",
    };
    return next;
  });

  try {
    setEditSaving(true);

    
    const res = await fetch("/api/shopify_status_update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id,
        icon: finalApps,                 // <— ICONS ARRAY
        logo_url: draft.logo_data || null, // <— LOGO (data URL string)
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Update failed");

    setMessage("✅ Icons & logo updated.");
  } catch (e) {
    setMessage("❌ DB update failed: " + e.message);
  } finally {
    setEditSaving(false);
    closeEdit();
  }
};



  /* ---------------------------------- UI ---------------------------------- */
  return (
    <>
      {/* Soft background with pastel blobs + grid */}
      <div className="relative min-h-screen overflow-hidden soft-bg">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#ffd9b3]/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#cfe3ff]/60 blur-3xl" />
        <div className="bg-grid absolute inset-0 opacity-[0.08]" />

        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div
            className={`mb-6 text-center ${
              mounted ? "animate-fadeUp" : "opacity-0"
            }`}
          >
            <h2 className="text-3xl font-extrabold tracking-tight text-[#163b6b] sm:text-4xl">
              Detailed Analytics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Shopify order → enriched products + payment &amp; fulfillment
              glances
            </p>
          </div>

          {/* Summary strip (responsive 1→2 columns) */}
          <div
            className={`mb-6 grid gap-4 sm:grid-cols-2 ${
              mounted ? "animate-fadeUp delay-100" : "opacity-0"
            }`}
          >
            <div className="glass-card group">
              <div className="grid grid-cols-1 gap-y-2 text-[15px] leading-7 text-gray-700">
                <div>
                  <span className="font-semibold text-gray-900">Customer:</span>{" "}
                  {order.customer_name || "—"}
                </div>
                <div>
                  <span className="font-semibold text-gray-900">Phone:</span>{" "}
                  {normalizePhone(order.phone) || "—"}
                </div>
                <div>
                  <span className="font-semibold text-gray-900">Password:</span>{" "}
                  {passwordPreview}
                </div>
              </div>
              <button
                onClick={handleAddAutomatically}
                disabled={processing}
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:scale-[1.02] hover:shadow-lg disabled:opacity-50"
              >
                {processing ? "Processing…" : "Add Automatically"}
              </button>
              {message && (
                <p className="mt-2 text-[13px] font-medium text-gray-700">
                  {message}
                </p>
              )}
            </div>

            <div className="glass-card">
              <div className="grid grid-cols-1 gap-y-2 text-[15px] leading-7 text-gray-700">
                {/* EDITABLE BUSINESS NAME (hidden until edit clicked) */}
                <div className="sm:flex sm:items-center sm:gap-3">
                  <label className="block text-sm font-semibold text-gray-900 sm:whitespace-nowrap">
                    Business Name:
                  </label>

                  {!editingBusiness ? (
                    <div className="mt-1 flex w-full items-center justify-between sm:mt-0">
                      <span className="truncate text-sm text-gray-800">
                        {order.business_name || businessName || "—"}
                      </span>
                      <button
                        className="ml-3 inline-flex items-center rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        onClick={() => {
                          setBusinessName(
                            order.business_name || businessName || ""
                          );
                          setEditingBusiness(true);
                          setBizMsg("");
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  ) : (
                    <div className="mt-1 flex w-full flex-col gap-2 sm:mt-0">
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Enter business name"
                        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={saveBusinessAndComplete}
                          disabled={savingBusiness}
                          className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                          {savingBusiness ? "Saving…" : "Save"}
                        </button>
                        <button
                          onClick={() => {
                            setBusinessName(
                              order.business_name || businessName || ""
                            );
                            setEditingBusiness(false);
                            setBizMsg("");
                          }}
                          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <span className="text-[11px] text-gray-500">
                          Saving will also mark order <b>completed</b>.
                        </span>
                      </div>
                      {bizMsg && (
                        <p className="text-[12px] font-medium text-gray-700">
                          {bizMsg}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <span className="font-semibold text-gray-900">Order:</span>{" "}
                  {order.order_name || "—"} •{" "}
                  {created ? created.toLocaleDateString("en-IN") : "—"}
                </div>
                <div>
                  <span className="font-semibold text-gray-900">Total:</span> ₹
                  {total.toLocaleString("en-IN")}
                </div>
                {/* NEW: show order status if available */}
                <div className="text-sm text-gray-700">
                  <span className="font-semibold text-gray-900">
                    Order Status:
                  </span>{" "}
                  {order.order_status || "—"}
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Use <b>Edit</b> to change business name. Saving will update the
                order and set status to <b>completed</b>.
              </p>
            </div>
          </div>

          {/* 3 info cards: responsive 1→3 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div
              className={`glass-card ${
                mounted ? "animate-fadeUp delay-150" : "opacity-0"
              }`}
            >
              <h4 className="mb-3 text-base font-semibold text-gray-900">
                📋 Order Info
              </h4>
              <div className="space-y-1 text-sm text-gray-700">
                <p>
                  <span className="font-medium">Order Name:</span>{" "}
                  {order.order_name}
                </p>
                <p>
                  <span className="font-medium">Shopify ID:</span>{" "}
                  {order.shopify_order_id || "—"}
                </p>
                <p>
                  <span className="font-medium">DB ID:</span> {order.id}
                </p>
                <p>
                  <span className="font-medium">Created:</span>{" "}
                  {created ? created.toLocaleString() : "—"}
                </p>
              </div>
            </div>

            <div
              className={`glass-card ${
                mounted ? "animate-fadeUp delay-200" : "opacity-0"
              }`}
            >
              <h4 className="mb-3 text-base font-semibold text-gray-900">
                💰 Payment
              </h4>
              <div className="space-y-1 text-sm text-gray-700">
                <p>
                  <span className="font-medium">Total:</span> ₹{total}
                </p>
                <p>
                  <span className="font-medium">Discount:</span> ₹
                  {order.discount || 0}
                </p>
                <p>
                  <span className="font-medium">Status:</span>{" "}
                  {order.payment_status || "—"}
                </p>
              </div>
            </div>

            <div
              className={`glass-card ${
                mounted ? "animate-fadeUp delay-300" : "opacity-0"
              }`}
            >
              <h4 className="mb-3 text-base font-semibold text-gray-900">
                📦 Fulfillment
              </h4>
              <div className="space-y-1 text-sm text-gray-700">
                <p>
                  <span className="font-medium">Delivery Address:</span>{" "}
                  {order.shipping_address1 ||
                    order.shipping_address2 ||
                    order.shipping_city ||
                    "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Products */}
          <div
            className={`mt-6 glass-card ${
              mounted ? "animate-fadeUp delay-400" : "opacity-0"
            }`}
          >
            <h4 className="mb-4 text-base font-semibold text-gray-900">
              🛍️ Auto-Generated Product{products.length > 1 ? "s" : ""}
            </h4>

            {products.length ? (
              <div className="space-y-4">
                {products.map((p, i) => {
                  const slotCount = getIconsCount(p.product_name, p.apps);
                  return (
                    <div
                      key={i}
                      className="rounded-xl border border-gray-200 bg-white/90 p-4 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-gray-900">
                            {p.product_name}
                          </div>
                          <div className="text-xs text-gray-600">
                            Type: {p.type} • Qty: {p.quantity} • Icons:{" "}
                            {slotCount}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="self-start rounded-full bg-white px-3 py-1 text-xs text-gray-700 ring-1 ring-gray-200 sm:self-auto">
                            {p.apps.length} apps
                          </span>
                          <button
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                            onClick={() => openEdit(i)}
                          >
                            Edit
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 border-t pt-3">
                        {p.apps.length ? (
                          <div className="flex flex-wrap gap-2">
                            {p.apps.map((a, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-gray-50 px-2.5 py-1 text-xs text-gray-700 ring-1 ring-gray-200 transition hover:ring-gray-300"
                                title={a.product_name}
                              >
                                {a.app_name === "Other"
                                  ? a.custom_name || "Other"
                                  : a.app_name}{" "}
                                → {a.product_name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">
                            No icons provided
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No products generated from icons.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Existing user modal */}
      {showPopup && userExist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fadeUp">
          <div className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-xl animate-pop">
            <button
              className="absolute right-3 top-3 text-gray-400 transition hover:scale-110 hover:text-gray-600"
              onClick={() => setShowPopup(false)}
            >
              ✕
            </button>
            <h3 className="mb-3 text-base font-semibold text-gray-900">
              User Already Exists
            </h3>
            <div className="space-y-1 text-sm text-gray-700">
              <p>
                <span className="font-medium">User ID:</span> {userExist.userid}
              </p>
              <p>
                <span className="font-medium">Name:</span> {userExist.name}
              </p>
              <p>
                <span className="font-medium">Business:</span>{" "}
                {userExist.business_name}
              </p>
            </div>
            <button
              onClick={handleCreateOrderForExisting}
              className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:scale-[1.01] hover:bg-blue-700"
            >
              Create New Order for this User
            </button>
            <p className="mt-2 text-xs text-gray-500">
              Current entry will use:{" "}
              <b>{(businessName || "—").trim() || "—"}</b>
            </p>
          </div>
        </div>
      )}

      {/* Edit product modal */}
      {editIndex >= 0 && draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl animate-pop">
            <button
              className="absolute right-3 top-3 text-gray-400 transition hover:scale-110 hover:text-gray-600"
              onClick={closeEdit}
              title="Close"
            >
              ✕
            </button>

            <h3 className="mb-1 text-base font-semibold text-gray-900">
              Edit: {draft.product_name}
            </h3>
            <p className="mb-4 text-xs text-gray-500">
              Update product logo and select icons for each slot. Choose{" "}
              <span className="font-medium">Other</span> to type a custom name,
              or <span className="font-medium">UPI</span> to upload a UPI image.
            </p>

            {/* Product logo upload */}
            <div className="mb-5 rounded-lg border border-gray-200 p-3">
              <div className="mb-2 text-sm font-medium text-gray-800">
                Product Logo
              </div>
              {draft.logo_data ? (
                <div className="mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draft.logo_data}
                    alt="Product logo"
                    className="h-14 w-14 rounded-lg object-cover ring-1 ring-gray-200"
                  />
                </div>
              ) : (
                <div className="mb-3 text-xs text-gray-500">
                  No logo selected
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) await handleProductLogo(f);
                  }}
                />
                Upload Logo
              </label>
            </div>

            {/* Icons editor */}
            <div className="space-y-3">
              {(draft.apps || []).map((a, i) => (
                <div key={i} className="rounded-lg border border-gray-200 p-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                    <div className="sm:w-56">
                      <label className="mb-1 block text-xs font-medium text-gray-700">
                        Icon Slot {i + 1}
                      </label>
                      <select
                        value={a.app_name || ""}
                        onChange={(e) => handleAppSelect(i, e.target.value)}
                        className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select icon</option>
                        {ALL_ICONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Conditional: Other -> custom name input */}
                    {a.app_name === "Other" && (
                      <div className="sm:flex-1">
                        <label className="mb-1 block text-xs font-medium text-gray-700">
                          Custom Name
                        </label>
                        <input
                          type="text"
                          value={a.custom_name || ""}
                          onChange={(e) => handleCustomName(i, e.target.value)}
                          placeholder="Enter custom label (e.g., Zomato)"
                          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="mt-1 text-[11px] text-gray-500">
                          Product label will be saved as “
                          {(a.custom_name || "").trim() || "Custom"}-QR”.
                        </p>
                      </div>
                    )}

                    {/* Conditional: UPI -> upload image */}
                    {a.app_name === "UPI" && (
                      <div className="sm:flex-1">
                        <label className="mb-1 block text-xs font-medium text-gray-700">
                          UPI Image
                        </label>
                        {a.upi_image_data ? (
                          <div className="mb-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={a.upi_image_data}
                              alt="UPI"
                              className="h-20 w-20 rounded-md object-cover ring-1 ring-gray-200"
                            />
                          </div>
                        ) : (
                          <div className="mb-2 text-xs text-gray-500">
                            No UPI image selected
                          </div>
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (f) await handleUPIImage(i, f);
                            }}
                          />
                          Upload UPI Image
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Read-only preview of final product_name */}
                  {(a.app_name || a.custom_name) && (
                    <div className="mt-2 rounded-md bg-gray-50 px-2 py-1 text-[12px] text-gray-600">
                      Will save as:{" "}
                      <span className="font-medium">
                        {a.product_name ||
                          (a.custom_name || a.app_name || "QR") + "-QR"}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                onClick={closeEdit}
                disabled={editSaving}
              >
                Cancel
              </button>
              <button
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                onClick={saveEdit}
                disabled={editSaving}
                title="Save changes"
              >
                {editSaving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Styles: soft background, grid, glass card, animations */}
      <style jsx global>{`
        .soft-bg {
          background: radial-gradient(
              1200px 500px at 10% -10%,
              #eef2ff 0%,
              transparent 60%
            ),
            radial-gradient(900px 500px at 90% 0%, #fff7ed 0%, transparent 58%),
            linear-gradient(180deg, #f8fafc 0%, #f6f7fb 100%);
        }
        .bg-grid {
          background-image: linear-gradient(to right, #000 1px, transparent 1px),
            linear-gradient(to bottom, #000 1px, transparent 1px);
          background-size: 28px 28px;
          mask-image: radial-gradient(
            ellipse at center,
            rgba(0, 0, 0, 0.2),
            transparent 60%
          );
        }
        .glass-card {
          border-radius: 1rem;
          border: 1px solid rgba(229, 231, 235, 1);
          background: rgba(255, 255, 255, 0.8);
          padding: 1.25rem;
          box-shadow: 0 1px 2px rgba(16, 24, 40, 0.06);
          backdrop-filter: blur(4px);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .glass-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(16, 24, 40, 0.08);
        }
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pop {
          0% {
            opacity: 0;
            transform: scale(0.92);
          }
          60% {
            opacity: 1;
            transform: scale(1.02);
          }
          100% {
            transform: scale(1);
          }
        }
        .animate-fadeUp {
          animation: fadeUp 0.5s ease forwards;
        }
        .animate-pop {
          animation: pop 0.45s cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
        }
        .delay-100 {
          animation-delay: 0.1s;
        }
        .delay-150 {
          animation-delay: 0.15s;
        }
        .delay-200 {
          animation-delay: 0.2s;
        }
        .delay-300 {
          animation-delay: 0.3s;
        }
        .delay-400 {
          animation-delay: 0.4s;
        }
      `}</style>
    </>
  );
}
