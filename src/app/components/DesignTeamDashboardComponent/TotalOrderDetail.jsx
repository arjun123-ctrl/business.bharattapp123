"use client";

import React, { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";

/* ---------------- helpers: robust normalization ---------------- */
// Parse if looks like JSON; otherwise return original primitive/string.
const tryJSON = (v) => {
  if (v == null) return null;
  if (typeof v !== "string") return v;
  const s = v.trim();
  if (!s || s === "null" || s === "undefined") return null;
  if (/^[\[{"]/.test(s)) {
    try {
      return JSON.parse(s);
    } catch {}
  }
  return s;
};

// Return the first string found within strings/arrays/objects (numeric keys).
const firstString = (v) => {
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) {
    for (const item of v) {
      const s = firstString(item);
      if (s) return s;
    }
    return "";
  }
  if (typeof v === "object") {
    // prefer numeric-key order if present
    const keys = Object.keys(v).sort((a, b) => Number(a) - Number(b));
    for (const k of keys) {
      const s = firstString(v[k]);
      if (s) return s;
    }
    // fallback any value
    for (const val of Object.values(v)) {
      const s = firstString(val);
      if (s) return s;
    }
    return "";
  }
  return String(v);
};

// Coerce to flat array of strings (handles string, comma-string, arrays, objects).
const toStringArray = (v) => {
  const x = tryJSON(v);
  if (x == null || x === "") return [];
  if (Array.isArray(x)) return x.map(firstString).filter(Boolean);
  if (typeof x === "object") return Object.values(x).map(firstString).filter(Boolean);
  if (typeof x === "string") {
    // split commas for simple lists like "Google,Instagram"
    if (x.includes(",")) return x.split(",").map((s) => s.trim()).filter(Boolean);
    return [x.trim()];
  }
  return [String(x)];
};

// For per-product arrays: pick value for index with fallback to first.
const pickForIndex = (arr, idx) => {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr[idx] ?? arr[0] ?? null;
};

// For icons: ensure an array of strings for that product index
const iconsForIndex = (iconsMatrix, idx) => {
  const v = pickForIndex(iconsMatrix, idx);
  return toStringArray(v); // always array of strings
};

// Safe text for table cells
const showText = (v, fallback = "NA") => {
  const s = firstString(tryJSON(v));
  return s || fallback;
};

// Safe image src (string or null)
const imageSrc = (v) => {
  const s = firstString(tryJSON(v));
  return s || null;
};
/* ---------------- end helpers ---------------- */

export default function TotalOrderDetailComponent() {
  const [op, setOp] = useState({});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState({});

  // fetch completed orders for this operator email
  const fetchCompletedOrders = async () => {
    try {
      const email = Cookies.get("operation_email");
      if (!email) {
        setLoading(false);
        return;
      }

      const res = await fetch(
        `/api/DesignTeamAPI/getallorderFullCompleted?email=${encodeURIComponent(email)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      setOrders(data?.success ? data.orders ?? [] : []);
    } catch (err) {
      console.error("❌ Fetch error:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // mark picked
  const markAsPicked = async (id) => {
    const email = Cookies.get("operation_email");
    if (!email) {
      alert("⚠️ No login email found. Please login again.");
      return;
    }

    try {
      setWorking((w) => ({ ...w, [id]: true }));
      const res = await fetch("/api/DesignTeamAPI/pick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.error || "❌ Failed to pick order");
        return;
      }
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      console.error("❌ Update error:", err);
      alert(`❌ Failed: ${err.message}`);
    } finally {
      setWorking((w) => ({ ...w, [id]: false }));
    }
  };

  // load on mount
  useEffect(() => {
    setOp({
      id: Cookies.get("operation_id"),
      email: Cookies.get("operation_email"),
      name: Cookies.get("operation_name"),
      type: Cookies.get("operation_type"),
    });
    fetchCompletedOrders();
  }, []);

  const counts = useMemo(() => {
    const customers = new Set(
      orders.map((o) => showText(o.customer_name) || showText(o.email) || showText(o.phone))
    );
    return {
      total: orders.length,
      customers: customers.size,
    };
  }, [orders]);

  // ----------------------------- UI -----------------------------
  if (loading) {
    return (
      <div className="min-h-[70vh] bg-gradient-to-br from-slate-50 to-indigo-50 px-3 py-6 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="h-36 animate-pulse rounded-2xl bg-white/70 ring-1 ring-black/5 shadow-sm" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl bg-white/70 ring-1 ring-black/5 shadow-sm"
              />
            ))}
          </div>
          <div className="mt-6 h-[420px] animate-pulse rounded-2xl bg-white/70 ring-1 ring-black/5 shadow-sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 px-3 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Operator header */}
        <div className="rounded-2xl bg-white/90 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">
                Welcome, {showText(op.name, "Operator")}
              </h1>
              <p className="text-sm text-slate-600">
                Type: <span className="font-medium capitalize">{showText(op.type, "—")}</span>{" "}
                • Email: <span className="font-medium">{showText(op.email, "—")}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:auto-cols-max sm:grid-flow-col">
              <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-center ring-1 ring-slate-200">
                <p className="text-xs text-slate-500">Completed Orders</p>
                <p className="mt-0.5 text-lg font-semibold text-slate-900">{counts.total}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Empty state */}
        {!orders.length ? (
          <div className="rounded-2xl bg-white/90 p-10 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-slate-600">No completed orders available.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-2xl bg-white/90 shadow-sm ring-1 ring-black/5 md:block">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="sticky top-0 bg-indigo-50/70 text-indigo-900 backdrop-blur">
                    <tr>
                      {[
                        "ID",
                        "Order",
                        "Customer",
                        "Email",
                        "Phone",
                        "Business",
                        "Product",
                        "Icons",
                        "Logos",
                        "UPI",
                        "Actions",
                      ].map((h) => (
                        <th key={h} className="px-4 py-3 text-left font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((order, idx) => {
                      // normalize incoming fields
                      const iconsArr = toStringArray(order.icon);          // may be array-of-arrays or flat
                      const logosArr = toStringArray(order.logo_url);      // strings/objs -> strings[]
                      const upisArr  = toStringArray(order.upi);           // strings/objs -> strings[]

                      // robust product list (supports JSON array/object or comma string)
                      const rawProducts = tryJSON(order.product_name);
                      let productsArr;
                      if (Array.isArray(rawProducts)) {
                        productsArr = rawProducts.map(firstString).filter(Boolean);
                      } else if (rawProducts && typeof rawProducts === "object") {
                        productsArr = Object.values(rawProducts).map(firstString).filter(Boolean);
                      } else {
                        const one = firstString(rawProducts ?? order.product_name ?? "");
                        productsArr = (one.includes(",") ? one.split(",") : [one])
                          .map((p) => p.trim())
                          .filter(Boolean);
                      }
                      if (!productsArr.length) productsArr = ["—"];

                      const isWorking = !!working[order.id];

                      return (
                        <React.Fragment key={order.id}>
                          {productsArr.map((prod, pIndex) => {
                            const iconList = iconsForIndex(iconsArr, pIndex); // array of strings
                            const logoVal  = pickForIndex(logosArr, pIndex);
                            const upiVal   = pickForIndex(upisArr, pIndex);

                            const logoSrc = imageSrc(logoVal);
                            const upiSrc  = imageSrc(upiVal);

                            return (
                              <tr
                                key={`${order.id}-${pIndex}`}
                                className={`${idx % 2 ? "bg-slate-50/60" : "bg-white"} hover:bg-indigo-50/50`}
                              >
                                {pIndex === 0 && (
                                  <>
                                    <td rowSpan={productsArr.length} className="px-4 py-3">
                                      {order.id}
                                    </td>
                                    <td rowSpan={productsArr.length} className="px-4 py-3 font-medium text-indigo-700">
                                      {showText(order.order_name, "—")}
                                    </td>
                                    <td rowSpan={productsArr.length} className="px-4 py-3">
                                      {showText(order.customer_name, "NA")}
                                    </td>
                                    <td rowSpan={productsArr.length} className="px-4 py-3">
                                      {showText(order.email, "NA")}
                                    </td>
                                    <td rowSpan={productsArr.length} className="px-4 py-3">
                                      {showText(order.phone, "NA")}
                                    </td>
                                    <td rowSpan={productsArr.length} className="px-4 py-3">
                                      {showText(order.business_name, "—")}
                                    </td>
                                  </>
                                )}

                                {/* product */}
                                <td className="px-4 py-3">{prod}</td>

                                {/* icons */}
                                <td className="px-4 py-3">
                                  {iconList.length ? (
                                    <div className="flex flex-wrap gap-1.5">
                                      {iconList.map((ic, i) => (
                                        <span
                                          key={i}
                                          className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200"
                                        >
                                          {ic}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-slate-400">No Icons</span>
                                  )}
                                </td>

                                {/* logo */}
                                <td className="px-4 py-3">
                                  {logoSrc ? (
                                    <img
                                      src={logoSrc}
                                      alt={`Logo ${pIndex + 1}`}
                                      className="h-12 w-12 rounded-md border object-cover"
                                      onError={(e) => {
                                        e.currentTarget.src =
                                          "https://via.placeholder.com/48x48.png?text=No";
                                      }}
                                    />
                                  ) : (
                                    <span className="text-slate-400">No Logo</span>
                                  )}
                                </td>

                                {/* upi */}
                                <td className="px-4 py-3">
                                  {upiSrc ? (
                                    <img
                                      src={upiSrc}
                                      alt={`UPI ${pIndex + 1}`}
                                      className="h-12 w-12 rounded-md border object-cover"
                                      onError={(e) => {
                                        e.currentTarget.src =
                                          "https://via.placeholder.com/48x48.png?text=UPI";
                                      }}
                                    />
                                  ) : (
                                    <span className="text-slate-400">No UPI</span>
                                  )}
                                </td>

                                {pIndex === 0 && (
                                  <td rowSpan={productsArr.length} className="px-4 py-3">
                                    <button
                                      onClick={() => markAsPicked(order.id)}
                                      disabled={isWorking}
                                      className={`rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition ${
                                        isWorking
                                          ? "cursor-not-allowed bg-slate-400"
                                          : "bg-amber-500 hover:bg-amber-600"
                                      }`}
                                    >
                                      {isWorking ? "Working..." : "Mark Picked"}
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-4 md:hidden">
              {orders.map((order) => {
                const iconsArr = toStringArray(order.icon);
                const logosArr = toStringArray(order.logo_url);
                const upisArr  = toStringArray(order.upi);

                const rawProducts = tryJSON(order.product_name);
                let productsArr;
                if (Array.isArray(rawProducts)) {
                  productsArr = rawProducts.map(firstString).filter(Boolean);
                } else if (rawProducts && typeof rawProducts === "object") {
                  productsArr = Object.values(rawProducts).map(firstString).filter(Boolean);
                } else {
                  const one = firstString(rawProducts ?? order.product_name ?? "");
                  productsArr = (one.includes(",") ? one.split(",") : [one])
                    .map((p) => p.trim())
                    .filter(Boolean);
                }
                if (!productsArr.length) productsArr = ["—"];

                const isWorking = !!working[order.id];

                return (
                  <div key={order.id} className="rounded-2xl bg-white/90 p-4 shadow-sm ring-1 ring-black/5">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500">Order</p>
                        <p className="text-sm font-semibold text-indigo-700">
                          {showText(order.order_name, "—")}
                        </p>
                      </div>
                      <button
                        onClick={() => markAsPicked(order.id)}
                        disabled={isWorking}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition ${
                          isWorking ? "cursor-not-allowed bg-slate-400" : "bg-amber-500 hover:bg-amber-600"
                        }`}
                      >
                        {isWorking ? "Working..." : "Mark Picked"}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                      <div>
                        <span className="text-slate-500">Customer:</span> {showText(order.customer_name, "NA")}
                      </div>
                      <div>
                        <span className="text-slate-500">Phone:</span> {showText(order.phone, "NA")}
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-500">Business:</span> {showText(order.business_name, "—")}
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {productsArr.map((prod, i) => {
                        const iconList = iconsForIndex(iconsArr, i);
                        const logoSrc = imageSrc(pickForIndex(logosArr, i));
                        const upiSrc  = imageSrc(pickForIndex(upisArr, i));

                        return (
                          <div key={`${order.id}-m-${i}`} className="rounded-xl border border-slate-200 p-3">
                            <div className="mb-1 text-sm font-medium text-slate-900">{prod}</div>
                            <div className="flex items-center gap-3">
                              <div className="min-w-[48px]">
                                {logoSrc ? (
                                  <img
                                    className="h-12 w-12 rounded-md border object-cover"
                                    src={logoSrc}
                                    alt="Logo"
                                    onError={(e) => {
                                      e.currentTarget.src =
                                        "https://via.placeholder.com/48x48.png?text=No";
                                    }}
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-md border bg-slate-50" />
                                )}
                              </div>
                              <div className="flex-1">
                                {iconList.length ? (
                                  <div className="flex flex-wrap gap-1">
                                    {iconList.map((ic, k) => (
                                      <span
                                        key={k}
                                        className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200"
                                      >
                                        {ic}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-400">No Icons</span>
                                )}
                              </div>
                              <div className="min-w-[48px]">
                                {upiSrc ? (
                                  <img
                                    className="h-12 w-12 rounded-md border object-cover"
                                    src={upiSrc}
                                    alt="UPI"
                                    onError={(e) => {
                                      e.currentTarget.src =
                                        "https://via.placeholder.com/48x48.png?text=UPI";
                                    }}
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-md border bg-slate-50" />
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
