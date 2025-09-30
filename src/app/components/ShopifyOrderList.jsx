"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function OrdersTable({ className = "" }) {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  // pagination
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);

  // ✅ Track completed rows (persist locally) — but DO NOT hide rows anymore
  const [completedIds, setCompletedIds] = useState(() => new Set());
  const [ready, setReady] = useState(false);

  // ✅ NEW: cache of detail-filled status returned by /api/track-order, keyed by orderCode (last 4)
  const [detailsByCode, setDetailsByCode] = useState(() => ({}));
  const inflightCodes = useRef(new Set()); // avoid duplicate in-flight requests

  // hydrate from localStorage once
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("completedOrderIds") || "[]");
      setCompletedIds(new Set(saved));
    } catch {}
    setReady(true);
  }, []);

  // persist completedIds
  useEffect(() => {
    localStorage.setItem("completedOrderIds", JSON.stringify([...completedIds]));
  }, [completedIds]);

  useEffect(() => {
    if (!ready) return;
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // ✅ Fetch orders from API (with cookies)
  async function fetchOrders() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/getShopifydataFromDB", {
        headers: { "Cache-Control": "no-store" },
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      const fetched = Array.isArray(data.orders) ? data.orders : [];

      // ✅ pull completed from DB
      const dbCompleted = new Set(
        fetched
          .filter((o) => String(o.order_status).toLowerCase() === "completed")
          .map((o) => o.id)
      );

      // ✅ union with local completed (but DON'T filter out rows)
      const unionCompleted = new Set([...completedIds, ...dbCompleted]);
      setCompletedIds(unionCompleted);

      setOrders(fetched);
    } catch (err) {
      setError("Something went wrong while fetching orders.");
    } finally {
      setLoading(false);
    }
  }

  // ✅ Mark Completed: update DB + flip badge locally (don’t remove row)
  async function markCompleted(orderId) {
    try {
      const res = await fetch(`/api/DesignTeamAPI/orderstatusupdated/${orderId}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (data?.success) {
        setCompletedIds((prev) => new Set([...prev, orderId]));
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, order_status: "completed" } : o))
        );
      } else {
        alert("Failed to update status");
      }
    } catch (err) {
      console.error("❌ Update error:", err);
      alert("Error updating order status");
    }
  }

  // ------- helpers -------
  const asBadges = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags.filter(Boolean);
    return String(tags)
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  };

  // 🔑 last-4 order code used by /api/track-order
  const getOrderCode = (row) => {
    if (row?.order_name) {
      const digits = String(row.order_name).replace(/\D/g, "");
      return digits.slice(-4);
    }
    const fallback = String(row?.id || "").replace(/\D/g, "");
    return fallback.slice(-4);
  };

  // small helpers for phone display
  const getRawPhone = (row) =>
    row.phone || row.customer_phone || row.shipping_phone || row.billing_phone || "";

  const prettyPhone = (raw) => {
    const digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    return digits;
  };

  const filtered = useMemo(() => {
    if (!q.trim()) return orders;
    const needle = q.toLowerCase();
    return orders.filter((o) => {
      const orderName = (o.order_name || o.name || `#${o.id || ""}`).toLowerCase();
      const customer = (o.customer_name || o.customer || o.shipping_name || "").toLowerCase();
      const business = (o.business_name || o.company || "").toLowerCase();
      const email = (o.email || o.customer_email || "").toLowerCase();
      const phone = (getRawPhone(o) || "").toLowerCase();
      const product = (o.product_name || o.line_items?.[0]?.name || "").toLowerCase();
      const tags = (Array.isArray(o.tags) ? o.tags.join(",") : (o.tags || "")).toLowerCase();
      return [orderName, customer, business, email, phone, product, tags].some((v) =>
        v.includes(needle)
      );
    });
  }, [orders, q]);

  // --- pagination calc ---
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * rowsPerPage;
  const end = Math.min(total, start + rowsPerPage);
  const pageRows = filtered.slice(start, end);
  const progress = total === 0 ? 0 : Math.round(((safePage + 1) / totalPages) * 100);

  // ✅ NEW: fetch detail status from /api/track-order for visible rows
  useEffect(() => {
    const codes = [...new Set(pageRows.map(getOrderCode).filter((c) => c && c.length >= 3))];
    if (codes.length === 0) return;

    const fetchOne = async (code) => {
      if (inflightCodes.current.has(code)) return;
      if (detailsByCode[code] !== undefined) return; // already cached

      inflightCodes.current.add(code);
      try {
        const res = await fetch("/api/track-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ orderCode: code }),
        });

        let filled = false;
        if (res.ok) {
          const data = await res.json();
          filled = !!data?.summary?.detailFilled;
        } else {
          // non-OK (404/400/etc) -> treat as pending
          filled = false;
        }
        setDetailsByCode((prev) => ({ ...prev, [code]: filled }));
      } catch (e) {
        // network error -> treat as pending
        setDetailsByCode((prev) => ({ ...prev, [code]: false }));
      } finally {
        inflightCodes.current.delete(code);
      }
    };

    // light concurrency (sequential is fine for 10/page)
    (async () => {
      for (const c of codes) {
        // eslint-disable-next-line no-await-in-loop
        await fetchOne(c);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageRows]); // refetch when page/search changes

  if (loading) return <p className="px-4 text-[15px]">Loading orders…</p>;
  if (error) return <p className="px-4 text-[15px] text-red-600">{error}</p>;
  if (!orders.length) return <p className="px-4 text-[15px]">No orders found.</p>;

  // 🔧 Define as a component so it's always in scope
  const ShopifyMark = () => (
    <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white ring-1 ring-gray-200">
      <svg viewBox="0 0 256 256" className="h-4 w-4" aria-hidden="true">
        <path fill="#95BF47" d="M213.7 56.4 177 47.5 138 60.6l37.1 9.3z" />
        <path fill="#5E8E3E" d="M138 60.6 116.9 66l41.3 10.3 16.9-6.4z" />
        <path fill="#5E8E3E" d="M116.9 66 80.5 75.8l39.9 10 37.8-9.5z" />
        <path fill="#5E8E3E" d="M80.5 75.8 42.3 85.9l38.6 9.3 39.5-9.4z" />
        <path fill="#95BF47" d="M42.3 85.9v120.6l125 31.7V117.6z" />
        <path fill="#5E8E3E" d="m167.3 238.2 46.4-17.5V59.7l-46.4-11.2z" />
        <path
          fill="#fff"
          d="M158.7 109.4c-7.8-5.9-18-9.7-27.6-9.7-22.2 0-32.6 16.7-32.6 34.4 0 13.7 7.3 24 19.3 24 8.7 0 14.1-4 17.2-8.6h.3v7.4c0 11.8-5.8 18.4-15.4 18.4-5.1 0-10.3-1.5-14.6-4.2l-3.8 16.4c5.1 2.2 12.4 3.6 18.4 3.6 24.1 0 35.9-17.6 35.9-41v-35.7c0-1.2.3-2.4.7-3.7l-2.8-1.9z"
        />
      </svg>
    </div>
  );

  // icons
  const TagIcon = () => (
    <svg
      className="inline h-4 w-4 -mt-0.5 mr-1 text-gray-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M20.59 13.41 11 3H4v7l9.59 9.59a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82Z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  );
  const BoxIcon = () => (
    <svg
      className="inline h-4 w-4 -mt-0.5 mr-1 text-gray-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m21 8-9-5-9 5 9 5 9-5Z" />
      <path d="M3 8v8l9 5 9-5V8" />
      <path d="M12 13V3" />
    </svg>
  );
  const PhoneIcon = () => (
    <svg
      className="inline h-4 w-4 -mt-0.5 mr-1 text-gray-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07A19.5 19.5 0 0 1 3.15 9.81 19.86 19.86 0 0 1 .08 1.18 2 2 0 0 1 2.06 0h3a2 2 0 0 1 2 1.72 12.8 12.8 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L6.1 8a16 16 0 0 0 6 6l1.36-1.21a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
  const EyeIcon = () => (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
  const CheckIcon = () => (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );

  return (
    <div className={`w-full ${className}`}>
      <div className="mx-auto w-full max-w-9xl px-3 sm:px-4">
        {/* Search */}
        <div className="mt-3 mb-3 flex items-center justify-between gap-2">
          <div className="relative flex w-full max-w-2xl items-center">
            <svg
              className="pointer-events-none absolute left-3 h-5 w-5 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
              className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 pl-10 pr-4 text-[14px] text-gray-700 outline-none placeholder:text-gray-400 focus:border-gray-300 focus:bg-white"
              placeholder="Search by Order, Customer, Phone, Product, Tags"
            />
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-[13px] font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
            Filter
          </button>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0">
              <thead>
                <tr className="bg-gray-50 text-gray-600">
                  {[
                    "Order ID",
                    "Order Date",
                    "Product",
                    "Customer",
                    "Phone",
                    "Shop",
                    "Price",
                    "Payment",
                    "Details",
                    "Tags",
                    "Actions",
                  ].map((h, i, arr) => (
                    <th
                      key={h}
                      className={`whitespace-nowrap px-4 py-3 text-left font-semibold ${
                        i === 0 ? "rounded-tl-xl" : i === arr.length - 1 ? "rounded-tr-xl" : ""
                      } text-[14px]`}
                    >
                      {h === "Phone" ? (
                        <span>
                          <PhoneIcon />
                          Phone
                        </span>
                      ) : h === "Tags" ? (
                        <span>
                          <TagIcon />
                          Tags
                        </span>
                      ) : h === "Product" ? (
                        <span>
                          <BoxIcon />
                          Product
                        </span>
                      ) : (
                        h
                      )}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {pageRows.map((row, idx) => {
                  const orderName = row.order_name || row.name || `#${row.id}`;
                  const orderId = String(orderName).replace(/\D/g, "") || row.id || "—";
                  const customerName =
                    row.customer_name || row.customer || row.shipping_name || "—";
                  const phoneRaw = getRawPhone(row);
                  const phonePretty = prettyPhone(phoneRaw);

                  const price =
                    row.total_price ?? row.total ?? row.amount ?? row.price ?? 0;
                  const productName =
                    row.product_name || row.line_items?.[0]?.name || "—";

                  // Payment badge
                  const paymentStatus =
                    row.payment_status || row.financial_status || "Pending";
                  const statusLower = String(paymentStatus).toLowerCase();
                  const paymentClass =
                    statusLower.includes("paid") || statusLower.includes("deliver")
                      ? "bg-green-100 text-green-700"
                      : statusLower.includes("action")
                      ? "bg-purple-100 text-purple-800"
                      : "bg-blue-100 text-blue-800";

                  // ✅ Details badge from /api/track-order
                  const orderCode =
                    row.order_name
                      ? row.order_name.replace(/\D/g, "").slice(-4)
                      : String(row.id || "").replace(/\D/g, "").slice(-4);

                  const apiFilled = detailsByCode[orderCode];
                  const detailsFilled = !!apiFilled; // default false until API caches it
                  const detailsClass = detailsFilled
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-800";

                  const tags = asBadges(row.tags);

                  const isCompleted =
                    completedIds.has(row.id) ||
                    String(row.order_status).toLowerCase() === "completed";

                  return (
                    <tr
                      key={row.id ?? `${orderId}-${start + idx}`}
                      className="border-t border-gray-100 text-[14px] text-gray-700 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        {orderId}
                      </td>

                      <td className="px-4 py-3">
                        {row.created_at
                          ? new Date(row.created_at).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      <td className="px-4 py-3">{productName}</td>
                      <td className="px-4 py-3">{customerName}</td>

                      {/* Phone (replaces Email) */}
                      <td className="px-4 py-3">
                        {phonePretty ? (
                          <a
                            href={`tel:${phoneRaw}`}
                            className="inline-flex items-center gap-1.5 text-blue-600 hover:underline"
                            title={phoneRaw}
                          >
                            <PhoneIcon />
                            <span className="truncate max-w-[180px] inline-block align-middle">
                              {phonePretty}
                            </span>
                          </a>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3"><ShopifyMark /></td>

                      <td className="px-4 py-3 font-semibold text-gray-900">
                        ₹{Number(price).toFixed(2)}
                      </td>

                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[12px] ${paymentClass}`}>
                          {paymentStatus}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[12px] ${detailsClass}`}>
                          {detailsFilled ? "Detail Filled" : "Detail Pending"}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <TagIcon />
                          {tags.length === 0 ? (
                            <span className="text-gray-400">—</span>
                          ) : (
                            tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-gray-100 px-2 py-0.5 text-[12px] text-gray-700 ring-1 ring-gray-200"
                              >
                                {t}
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              router.push(`/operations/ShowShopifyOrderDetail/${orderCode}`)
                            }
                            title="View order"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-white hover:bg-violet-700 shadow-sm"
                          >
                            <EyeIcon />
                          </button>

                          <button
                            onClick={() => !isCompleted && markCompleted(row.id)}
                            disabled={isCompleted}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
                              isCompleted
                                ? "bg-emerald-200 text-emerald-900 cursor-not-allowed"
                                : "bg-emerald-600 text-white hover:bg-emerald-700"
                            }`}
                          >
                            <CheckIcon />
                            {isCompleted ? "Completed" : "Mark Completed"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="border-t border-gray-100 bg-neutral-900 text-neutral-100">
            <div className="px-3 pt-2">
              <div className="h-2 w-full rounded-full bg-neutral-700">
                <div
                  className="h-2 rounded-full bg-neutral-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2 text-[13px]">
                <span className="text-neutral-200">Rows per page:</span>
                <div className="relative">
                  <select
                    value={rowsPerPage}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRowsPerPage(val);
                      setPage(0);
                    }}
                    className="appearance-none rounded-md bg-neutral-800 px-3 py-1.5 pr-7 text-neutral-100 outline-none ring-1 ring-neutral-700 hover:bg-neutral-700"
                  >
                    {[5, 10, 20, 50].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[13px] text-neutral-200">
                  {total === 0 ? "0–0 of 0" : `${start + 1}–${end} of ${total}`}
                </span>

                <div className="flex items-center">
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={safePage === 0}
                    className="mx-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-200 hover:bg-neutral-800 disabled:opacity-40"
                    title="Previous page"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={safePage >= totalPages - 1}
                    className="mx-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-200 hover:bg-neutral-800 disabled:opacity-40"
                    title="Next page"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* /Pagination */}
        </div>
      </div>
    </div>
  );
}
