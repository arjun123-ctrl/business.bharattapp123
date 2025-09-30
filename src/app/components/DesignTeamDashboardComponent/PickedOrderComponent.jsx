// TotalOrderDetailComponent.jsx
"use client";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

/* ----------------- Helpers ----------------- */
const isSVGFile = (file) => {
  if (!file) return false;
  const byType = file.type === "image/svg+xml";
  const byExt = (file.name || "").toLowerCase().endsWith(".svg");
  return byType || byExt;
};

// last 4 digits from order_name or id
const fourDigit = (order) => {
  const src = String(order.order_name || order.id || "");
  const digits = src.replace(/\D/g, "");
  return digits.slice(-4) || (String(order.id || "").slice(-4) || "----");
};

// safely parse JSON-like strings
const tryParse = (v) => {
  if (typeof v !== "string") return v;
  const s = v.trim();
  if (!(s.startsWith("{") || s.startsWith("["))) return v; // plain url string
  try {
    return JSON.parse(s);
  } catch {
    return v; // leave as-is
  }
};

// pick per-product value from string/object/array/JSON-string
const pickPerProduct = (val, idx) => {
  if (val == null) return undefined;
  const v = tryParse(val);

  if (typeof v === "string") return v; // plain URL
  if (Array.isArray(v)) return v[idx] ?? v[0];
  if (typeof v === "object") {
    if (v[idx] != null) return v[idx];
    const key = String(idx);
    if (v[key] != null) return v[key];
    const first = Object.keys(v).sort()[0];
    return v[first];
  }
  return undefined;
};

// normalize any → object { [index]: value }
const toObj = (val) => {
  const v = tryParse(val);
  if (!v) return {};
  if (typeof v === "string") return { 0: v };
  if (Array.isArray(v)) return Object.fromEntries(v.map((x, i) => [i, x]));
  if (typeof v === "object") return { ...v };
  return {};
};

// download link builder for any input (string/object/array/JSON-string)
const getDownloadHref = (val, idx) => {
  if (!val) return "";
  const v = tryParse(val);
  if (typeof v === "string") {
    return `/api/download-logo?url=${encodeURIComponent(v)}`;
  }
  return `/api/download-logo?url=${encodeURIComponent(
    JSON.stringify(v)
  )}&index=${idx}`;
};

// util to show CSV text
const toCSV = (val) =>
  Array.isArray(val) ? val.join(", ") : typeof val === "string" ? val : "";

// normalize phone: keep last 10 digits, drop +91 etc.
const normalizePhone = (p) => {
  if (!p) return "";
  let c = String(p).replace(/\D/g, "");
  if (c.startsWith("91") && c.length > 10) c = c.slice(-10);
  if (c.length > 10) c = c.slice(-10);
  return c;
};

/* ===================================================== */
export default function TotalOrderDetailComponent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState({});
  const [uploading, setUploading] = useState({}); // confirm SVG
  const [uploadingLogo, setUploadingLogo] = useState({}); // logos

  // inline edit state
  const [editing, setEditing] = useState({}); // orderId -> bool
  const [drafts, setDrafts] = useState({}); // orderId -> { customer_name, phone, business_name, icons:{}, logo_url:{} }

  // NEW: phone → userId map (for /dashboard/<id> link)
  const [userIdsByPhone, setUserIdsByPhone] = useState({}); // { "7722984456": "5587" }

  /* -------- Fetch orders -------- */
  const fetchMyOrders = async () => {
    try {
      const email = Cookies.get("operation_email");
      if (!email) {
        alert("⚠️ No login email found. Please login again.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/DesignTeamAPI/getallcompletedOrder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        cache: "no-store",
      });

      const data = await res.json();
      setOrders(data?.success ? data.orders || [] : []);
    } catch (err) {
      console.error("❌ Fetch error:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  /* -------- Map phone → userId (once orders load) -------- */
  useEffect(() => {
    if (!orders?.length) return;

    // prepare set of unique normalized phones we don't know yet
    const phones = Array.from(
      new Set(
        orders
          .map((o) => normalizePhone(o.phone || o.email))
          .filter(Boolean)
      )
    ).filter((ph) => !(ph in userIdsByPhone));

    if (!phones.length) return;

    (async () => {
      try {
        const results = await Promise.all(
          phones.map(async (ph) => {
            try {
              // Your existing endpoint that looks up a user by "email" (you store phone in email)
              const res = await fetch("/api/check-user", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: ph }),
              });
              const data = await res.json();
              return [ph, data?.userid ? String(data.userid) : null];
            } catch {
              return [ph, null];
            }
          })
        );

        setUserIdsByPhone((prev) => {
          const next = { ...prev };
          results.forEach(([ph, id]) => {
            next[ph] = id;
          });
          return next;
        });
      } catch (e) {
        console.error("userId lookup failed:", e);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  /* -------- Confirm SVG upload/replace -------- */
  const uploadConfirmImg = async (id, prodIndex, file) => {
    try {
      if (!file) return;
      if (!isSVGFile(file)) {
        alert("❌ Sirf SVG file upload kar sakte ho (.svg).");
        return;
      }
      setUploading((u) => ({ ...u, [`${id}-${prodIndex}`]: true }));

      const formData = new FormData();
      formData.append("file", file);
      formData.append("orderId", id);
      formData.append("productIndex", String(prodIndex));

      const res = await fetch("/api/DesignTeamAPI/upload-confirm-img", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error || "Failed to upload image");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, confirm_img: { ...(o.confirm_img || {}), [prodIndex]: data.url } }
            : o
        )
      );
      alert("✅ SVG uploaded successfully");
    } catch (err) {
      console.error("❌ Upload error:", err);
      alert(err.message);
    } finally {
      setUploading((u) => ({ ...u, [`${id}-${prodIndex}`]: false }));
    }
  };

  /* -------- Logo upload/replace -------- */
  const uploadLogoImg = async (id, prodIndex, file) => {
    try {
      if (!file) return;
      setUploadingLogo((u) => ({ ...u, [`${id}-${prodIndex}`]: true }));

      const formData = new FormData();
      formData.append("file", file);
      formData.append("orderId", id);
      formData.append("productIndex", String(prodIndex));

      const res = await fetch("/api/DesignTeamAPI/upload-logo", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error || "Failed to upload logo");

      // reflect immediately
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, logo_url: { ...(o.logo_url || {}), [prodIndex]: data.url } }
            : o
        )
      );
      setDrafts((d) => ({
        ...d,
        [id]: {
          ...(d[id] || {}),
          logo_url: { ...((d[id] && d[id].logo_url) || {}), [prodIndex]: data.url },
        },
      }));

      alert("✅ Logo uploaded");
    } catch (err) {
      console.error("upload-logo error:", err);
      alert(err.message);
    } finally {
      setUploadingLogo((u) => ({ ...u, [`${id}-${prodIndex}`]: false }));
    }
  };

  /* -------- Mark confirmed -------- */
  const markAsConfirmed = async (id) => {
    try {
      setWorking((w) => ({ ...w, [id]: true }));
      const order = orders.find((o) => o.id === id);

      const res = await fetch("/api/shopify_status_update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          order_status: "confirmed",
          confirm_img: order.confirm_img || {},
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to confirm");

      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, order_status: "confirmed" } : o))
      );
      alert("✅ Order marked as confirmed");
    } catch (err) {
      console.error("❌ Confirm error:", err);
      alert(`❌ Failed: ${err.message}`);
    } finally {
      setWorking((w) => ({ ...w, [id]: false }));
    }
  };

  /* -------- Edit handlers -------- */
  const toggleEdit = (order) => {
    setEditing((e) => ({ ...e, [order.id]: !e[order.id] }));
    if (!editing[order.id]) {
      setDrafts((d) => ({
        ...d,
        [order.id]: {
          customer_name: order.customer_name || "",
          phone: order.phone || "",
          business_name: order.business_name || "",
          icon: toObj(order.icon),
          logo_url: toObj(order.logo_url),
        },
      }));
    }
  };

  const saveEdits = async (order) => {
    try {
      setWorking((w) => ({ ...w, [order.id]: true }));
      const draft = drafts[order.id] || {};

      const payload = {
        id: order.id,
        customer_name: draft.customer_name ?? "",
        business_name: draft.business_name ?? "",
        phone: draft.phone ?? "",
        icon: draft.icon || {},
        logo_url: draft.logo_url || {},
      };

      const res = await fetch("/api/DesignTeamAPI/update-order-fields", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                customer_name: payload.customer_name,
                business_name: payload.business_name,
                phone: payload.phone,
                icon: payload.icon,
                logo_url: payload.logo_url,
              }
            : o
        )
      );
      setEditing((e) => ({ ...e, [order.id]: false }));
      alert("✅ Updated successfully");
    } catch (err) {
      console.error("❌ Update error:", err);
      alert(err.message);
    } finally {
      setWorking((w) => ({ ...w, [order.id]: false }));
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  if (loading) return <p className="p-4 text-gray-600">Loading...</p>;
  if (!orders.length) return <p className="p-4 text-gray-600">No orders found.</p>;

  return (
    <div className="overflow-x-auto mt-4">
      <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden shadow text-sm">
        <thead className="bg-blue-100 text-blue-800 font-semibold">
          <tr>
            <th className="px-6 py-4 text-left">Order(#4)</th>
            <th className="px-6 py-4 text-left">Customer</th>
            <th className="px-6 py-4 text-left">Email</th>
            <th className="px-6 py-4 text-left">Phone</th>
            <th className="px-6 py-4 text-left">Business</th>
            <th className="px-6 py-4 text-left">Logo</th>
            <th className="px-6 py-4 text-left">Icons</th>
            <th className="px-6 py-4 text-left">Product</th>
            <th className="px-6 py-4 text-left">Confirm Img</th>
            <th className="px-6 py-4 text-left">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200">
          {orders
            .filter((order) => order.order_status === "picked")
            .flatMap((order, idx) => {
              const productsArr = (order.product_name || "")
                .split(",")
                .map((p) => p.trim())
                .filter(Boolean);

              const isWorking = !!working[order.id];
              const isEditing = !!editing[order.id];
              const draft = drafts[order.id] || {};

              return productsArr.map((prod, pIndex) => {
                const logoUrl = pickPerProduct(order.logo_url, pIndex); // ✅ robust
                const iconsVal = pickPerProduct(order.icon, pIndex);
                const confirmImg = order.confirm_img?.[pIndex];

                const isUploading = !!uploading[`${order.id}-${pIndex}`];
                const isUploadingLg = !!uploadingLogo[`${order.id}-${pIndex}`];

                // edit values
                const dLogo =
                  pickPerProduct(draft.logo_url, pIndex) ?? logoUrl ?? "";
                const dIconsCSV = toCSV(
                  pickPerProduct(draft.icon, pIndex) ?? iconsVal
                );

                // compute target user id for /dashboard link
                const normPhone = normalizePhone(order.phone || order.email);
                const viewUserId = userIdsByPhone[normPhone] || order.id;

                return (
                  <tr
                    key={`${order.id}-${pIndex}`}
                    className={`${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-blue-50`}
                  >
                    {/* Row-span (first product row only) */}
                    {pIndex === 0 && (
                      <>
                        <td
                          rowSpan={productsArr.length}
                          className="px-6 py-4 whitespace-nowrap font-medium text-blue-700"
                          title={order.order_name}
                        >
                          {fourDigit(order)}
                          <div className="text-xs text-gray-500">
                            {order.order_name}
                          </div>
                        </td>

                        <td
                          rowSpan={productsArr.length}
                          className="px-6 py-4 whitespace-nowrap"
                        >
                          {!isEditing ? (
                            order.customer_name || "NA"
                          ) : (
                            <input
                              value={draft.customer_name ?? ""}
                              onChange={(e) =>
                                setDrafts((d) => ({
                                  ...d,
                                  [order.id]: {
                                    ...d[order.id],
                                    customer_name: e.target.value,
                                  },
                                }))
                              }
                              className="border rounded px-2 py-1 w-40"
                            />
                          )}
                        </td>

                        <td
                          rowSpan={productsArr.length}
                          className="px-6 py-4 whitespace-nowrap"
                        >
                          {order.email || "NA"}
                        </td>

                        <td
                          rowSpan={productsArr.length}
                          className="px-6 py-4 whitespace-nowrap"
                        >
                          {!isEditing ? (
                            order.phone || "NA"
                          ) : (
                            <input
                              value={draft.phone ?? ""}
                              onChange={(e) =>
                                setDrafts((d) => ({
                                  ...d,
                                  [order.id]: {
                                    ...d[order.id],
                                    phone: e.target.value,
                                  },
                                }))
                              }
                              className="border rounded px-2 py-1 w-40"
                            />
                          )}
                        </td>

                        <td
                          rowSpan={productsArr.length}
                          className="px-6 py-4 whitespace-nowrap"
                        >
                          {!isEditing ? (
                            order.business_name || "—"
                          ) : (
                            <input
                              value={draft.business_name ?? ""}
                              onChange={(e) =>
                                setDrafts((d) => ({
                                  ...d,
                                  [order.id]: {
                                    ...d[order.id],
                                    business_name: e.target.value,
                                  },
                                }))
                              }
                              className="border rounded px-2 py-1 w-44"
                            />
                          )}
                        </td>
                      </>
                    )}

                    {/* Logo (view + download) or upload in edit mode) */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {!isEditing ? (
                        logoUrl ? (
                          <div className="flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={logoUrl}
                              alt="Logo"
                              className="w-10 h-10 object-contain border rounded"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                            <a
                              href={getDownloadHref(order.logo_url, pIndex)}
                              className="text-blue-600 hover:underline text-xs"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Download
                            </a>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">No logo</span>
                        )
                      ) : (
                        <div className="flex items-center gap-2">
                          {dLogo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={dLogo}
                              alt="Logo"
                              className="w-10 h-10 object-contain border rounded"
                            />
                          ) : null}
                          <input
                            type="file"
                            accept="image/*,.svg"
                            disabled={isUploadingLg}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              uploadLogoImg(order.id, pIndex, file);
                            }}
                          />
                          {isUploadingLg && (
                            <p className="text-xs text-gray-500">Uploading...</p>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Icons */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {!isEditing ? (
                        iconsVal ? (
                          Array.isArray(iconsVal)
                            ? iconsVal.join(", ")
                            : String(iconsVal)
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )
                      ) : (
                        <input
                          value={dIconsCSV}
                          onChange={(e) => {
                            const arr = e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean);
                            setDrafts((d) => ({
                              ...d,
                              [order.id]: {
                                ...d[order.id],
                                icon: {
                                  ...(d[order.id]?.icon || {}),
                                  [pIndex]: arr,
                                },
                              },
                            }));
                          }}
                          placeholder="icon1, icon2, icon3"
                          className="border rounded px-2 py-1 w-56"
                        />
                      )}
                    </td>

                    {/* Product */}
                    <td className="px-6 py-4 whitespace-nowrap">{prod}</td>

                    {/* Confirm Img */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {confirmImg ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={confirmImg}
                            alt="Confirm"
                            className="w-16 h-16 object-cover border rounded"
                          />
                        ) : (
                          <span className="text-gray-400 text-xs">No SVG</span>
                        )}
                        <div>
                          <input
                            type="file"
                            accept="image/svg+xml,.svg"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (!isSVGFile(file)) {
                                alert("❌ Sirf SVG file upload kar sakte ho (.svg).");
                                e.target.value = "";
                                return;
                              }
                              uploadConfirmImg(order.id, pIndex, file);
                            }}
                          />
                          {isUploading && (
                            <p className="text-xs text-gray-500">Uploading...</p>
                          )}
                          <p className="text-[10px] text-gray-400">
                            * Re-upload se previous SVG replace ho jayegi
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    {pIndex === 0 && (
                      <td
                        rowSpan={productsArr.length}
                        className="px-6 py-4 whitespace-nowrap"
                      >
                        <div className="flex items-center gap-2">
                          <a
                            href={`/operations/dashboard/${viewUserId}`}
                            className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded inline-block"
                            title={`View (User ID: ${viewUserId})`}
                          >
                            👁️ View
                          </a>

                          {order.order_status === "picked" && (
                            <button
                              onClick={() => markAsConfirmed(order.id)}
                              disabled={
                                !order.confirm_img ||
                                Object.keys(order.confirm_img).length <
                                  productsArr.length ||
                                isWorking
                              }
                              className={`px-3 py-1 text-white text-xs rounded ${
                                !order.confirm_img ||
                                Object.keys(order.confirm_img).length <
                                  productsArr.length ||
                                isWorking
                                  ? "bg-gray-400 cursor-not-allowed"
                                  : "bg-green-600 hover:bg-green-700"
                              }`}
                            >
                              {isWorking ? "Working..." : "Mark Confirmed"}
                            </button>
                          )}

                          {!isEditing ? (
                            <button
                              onClick={() => toggleEdit(order)}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded"
                            >
                              ✏️ Edit
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => saveEdits(order)}
                                disabled={isWorking}
                                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded"
                              >
                                💾 Save
                              </button>
                              <button
                                onClick={() =>
                                  setEditing((e) => ({
                                    ...e,
                                    [order.id]: false,
                                  }))
                                }
                                className="px-3 py-1 bg-gray-200 text-gray-800 text-xs rounded"
                              >
                                ✖ Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              });
            })}
        </tbody>
      </table>
    </div>
  );
}
