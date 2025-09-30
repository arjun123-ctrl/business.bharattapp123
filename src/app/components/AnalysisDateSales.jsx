"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Dynamically import to avoid SSR issues
const DateRange = dynamic(
  () => import("react-date-range").then((m) => m.DateRange),
  { ssr: false }
);
import {
  addDays,
  startOfWeek,
  startOfMonth,
  endOfWeek,
  endOfMonth,
} from "date-fns";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

export default function OrdersSummary() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // --- Date range (Shopify style) ---
  const [openRange, setOpenRange] = useState(false);
  const [range, setRange] = useState([
    { startDate: null, endDate: null, key: "selection" },
  ]);
  const startDate = range[0].startDate;
  const endDate = range[0].endDate;

  // Pretty label for the button
  const rangeLabel = useMemo(() => {
    if (!startDate && !endDate) return "Select date range";
    if (startDate && !endDate) return formatDate(startDate);
    return `${formatDate(startDate)} → ${formatDate(endDate)}`;
  }, [startDate, endDate]);

  function formatDate(d) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  }

  // helpers
  const setQuick = (s, e) =>
    setRange([{ startDate: s, endDate: e, key: "selection" }]);

  // ✅ Normalize to ISO for API
  const normalizeDateRange = () => {
    let startISO, endISO;
    if (startDate) {
      const s = new Date(startDate);
      s.setHours(0, 0, 0, 0);
      startISO = s.toISOString();
    }
    if (endDate) {
      const e = new Date(endDate);
      e.setHours(23, 59, 59, 999);
      endISO = e.toISOString();
    }
    return { startISO, endISO };
  };

  // 🔹 Fetch Shopify Orders
  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const { startISO, endISO } = normalizeDateRange();

      let url = `/api/get-orders-for-shopifyOrders?status=any`;
      if (startISO) url += `&start_date=${encodeURIComponent(startISO)}`;
      if (endISO) url += `&end_date=${encodeURIComponent(endISO)}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();

      // Remove voided & canceled
      const validOrders = (data.orders || []).filter(
        (o) => o.cancelled_at === null && o.financial_status !== "voided"
      );
      setOrders(validOrders);
    } catch (err) {
      console.error(err);
      setError("Failed to load orders");
    }
    setLoading(false);
  };

  // Split
  const paidOrders = orders.filter((o) => o.financial_status === "paid");
  const partialOrders = orders.filter(
    (o) => o.financial_status === "partially_paid"
  );

  // Totals
  const totalPaid = paidOrders.reduce(
    (sum, o) => sum + parseFloat(o.total_price || 0),
    0
  );
  const totalPartialPaid = partialOrders.reduce((sum, o) => {
    const full = parseFloat(o.total_price || 0);
    const outstanding = parseFloat(o.total_outstanding || 0) || 0;
    return sum + (full - outstanding);
  }, 0);
  const totalDueAmount = partialOrders.reduce((sum, o) => {
    const outstanding = parseFloat(o.total_outstanding || 0) || 0;
    return sum + outstanding;
  }, 0);
  const totalSale = totalPaid + totalPartialPaid + totalDueAmount;
  const totalOrdersCount = paidOrders.length + partialOrders.length;

  // Excel export (unchanged from yours)
  const exportExcel = (type) => {
    let exportData = [];
    if (type === "paid") {
      exportData = [
        { Summary: "TOTAL PAID", "Total Amount (₹)": totalPaid.toFixed(2) },
        ...paidOrders.map((o) => {
          const shipping = o.shipping_address || {};
          return {
            "Order ID": o.id,
            "Order Name": o.name,
            "Financial Status": o.financial_status,
            "Total Amount (₹)": o.total_price,
            "Paid Amount (₹)": o.total_price,
            "Due Amount (₹)": 0,
            "Delivery Status": o.fulfillment_status || "pending",
            Customer: o.customer?.email || "N/A",
            "Shipping Address": `${shipping.address1 || ""}, ${
              shipping.address2 || ""
            }, ${shipping.city || ""}`.trim(),
            State: shipping.province || "N/A",
            Pincode: shipping.zip || "N/A",
            "Created At": new Date(o.created_at).toLocaleString(),
          };
        }),
      ];
    }
    if (type === "partial") {
      exportData = [
        {
          Summary: "TOTAL PARTIAL",
          "Paid Amount (₹)": totalPartialPaid.toFixed(2),
          "Due Amount (₹)": totalDueAmount.toFixed(2),
        },
        ...partialOrders.map((o) => {
          const shipping = o.shipping_address || {};
          const full = parseFloat(o.total_price || 0);
          const outstanding = parseFloat(o.total_outstanding || 0) || 0;
          const paid = full - outstanding;
          return {
            "Order ID": o.id,
            "Order Name": o.name,
            "Financial Status": o.financial_status,
            "Total Amount (₹)": full,
            "Paid Amount (₹)": paid,
            "Due Amount (₹)": outstanding,
            "Delivery Status": o.fulfillment_status || "pending",
            Customer: o.customer?.email || "N/A",
            "Shipping Address": `${shipping.address1 || ""}, ${
              shipping.address2 || ""
            }, ${shipping.city || ""}`.trim(),
            State: shipping.province || "N/A",
            Pincode: shipping.zip || "N/A",
            "Created At": new Date(o.created_at).toLocaleString(),
          };
        }),
      ];
    }
    if (type === "due") {
      exportData = [
        { Summary: "TOTAL DUE", "Due Amount (₹)": totalDueAmount.toFixed(2) },
        ...partialOrders.map((o) => {
          const shipping = o.shipping_address || {};
          const full = parseFloat(o.total_price || 0);
          const outstanding = parseFloat(o.total_outstanding || 0) || 0;
          const paid = full - outstanding;
          return {
            "Order ID": o.id,
            "Order Name": o.name,
            "Total Amount (₹)": full,
            "Paid Amount (₹)": paid,
            "Due Amount (₹)": outstanding,
            "Delivery Status": o.fulfillment_status || "pending",
            Customer: o.customer?.email || "N/A",
            "Shipping Address": `${shipping.address1 || ""}, ${
              shipping.address2 || ""
            }, ${shipping.city || ""}`.trim(),
            State: shipping.province || "N/A",
            Pincode: shipping.zip || "N/A",
            "Created At": new Date(o.created_at).toLocaleString(),
          };
        }),
      ];
    }
    if (type === "totalSale") {
      exportData = [
        {
          Summary: "TOTAL SALE",
          "Total Orders": totalOrdersCount,
          "Paid Amount (₹)": totalPaid.toFixed(2),
          "Partial Paid (₹)": totalPartialPaid.toFixed(2),
          "Due Amount (₹)": totalDueAmount.toFixed(2),
          "Total Sale (₹)": totalSale.toFixed(2),
        },
        ...[...paidOrders, ...partialOrders].map((o) => {
          const shipping = o.shipping_address || {};
          const full = parseFloat(o.total_price || 0);
          const outstanding = parseFloat(o.total_outstanding || 0) || 0;
          const paid =
            o.financial_status === "paid" ? full : full - outstanding;
          return {
            "Order ID": o.id,
            "Order Name": o.name,
            "Financial Status": o.financial_status,
            "Total Amount (₹)": full,
            "Paid Amount (₹)": paid,
            "Due Amount (₹)": outstanding,
            "Delivery Status": o.fulfillment_status || "pending",
            Customer: o.customer?.email || "N/A",
            "Shipping Address": `${shipping.address1 || ""}, ${
              shipping.address2 || ""
            }, ${shipping.city || ""}`.trim(),
            State: shipping.province || "N/A",
            Pincode: shipping.zip || "N/A",
            "Created At": new Date(o.created_at).toLocaleString(),
          };
        }),
      ];
    }

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
      }),
      `${type}-orders.xlsx`
    );
  };

  // --- UI ---
  return (
    <div className="p-6 max-w-[1440px] mx-auto">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-3xl">📊</span>
        <h1 className="text-2xl font-extrabold text-blue-700">
          Shopify Orders Summary
        </h1>
      </div>

      {/* Date range + Load */}
      <div className="flex flex-wrap items-center gap-3 mb-6 relative">
        {/* Popover Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenRange((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold bg-white hover:bg-gray-50 border-gray-300"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M8 2v2M16 2v2M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                stroke="#4f46e5"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            {rangeLabel}
          </button>

          {/* Popover content */}
          {/* Popover content (NO quick ranges) */}
          {openRange && (
            <div className="absolute z-50 mt-2 rounded-2xl border border-gray-200 bg-white shadow-xl p-3">
              <div className="rounded-lg overflow-hidden">
                <DateRange
                  ranges={range}
                  onChange={(item) => setRange([item.selection])}
                  // --- stability / UX tweaks ---
                  months={2}
                  direction="horizontal"
                  fixedHeight
                  moveRangeOnFirstSelection={false}
                  preventSnapRefocus={true}
                  calendarFocus="backwards"
                  editableDateInputs={false}
                  rangeColors={["#4f46e5"]}
                  monthDisplayFormat="LLLL yyyy"
                  weekStartsOn={1}
                  shownDate={range[0].startDate || new Date()}
                />
              </div>

              <div className="flex justify-between gap-2 pt-3">
                <button
                  onClick={() =>
                    setRange([
                      { startDate: null, endDate: null, key: "selection" },
                    ])
                  }
                  className="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50"
                >
                  Clear
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setOpenRange(false)}
                    className="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setOpenRange(false);
                      fetchOrders();
                    }}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700"
                  >
                    Apply & Load
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className={`px-5 py-2 rounded-xl text-white text-sm font-semibold ${
            loading ? "bg-gray-400" : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          {loading ? "Loading..." : "Load Orders"}
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {/* 4-up compact cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          badge="PAID"
          title="Paid Orders"
          amount={`₹${totalPaid.toFixed(2)}`}
          sub={`Total Amount • ${paidOrders.length} orders`}
          onDownload={() => exportExcel("paid")}
          disabled={paidOrders.length === 0}
        />

        <MetricCard
          badge="PARTIAL"
          title="Partial Paid"
          amount={`₹${totalPartialPaid.toFixed(2)}`}
          sub={`Paid • ${
            partialOrders.length
          } orders • Due ₹${totalDueAmount.toFixed(2)}`}
          onDownload={() => exportExcel("partial")}
          disabled={partialOrders.length === 0}
        />

        <MetricCard
          badge="DUE"
          title="Total Due"
          amount={`₹${totalDueAmount.toFixed(2)}`}
          sub={`Across ${partialOrders.length} orders`}
          onDownload={() => exportExcel("due")}
          disabled={partialOrders.length === 0}
        />

        <MetricCard
          badge="TOTAL"
          title="Total Sale"
          amount={`₹${totalSale.toFixed(2)}`}
          sub={`Total Orders: ${totalOrdersCount}`}
          onDownload={() => exportExcel("totalSale")}
          disabled={orders.length === 0}
        />
      </div>
    </div>
  );
}

function MetricCard({ badge, title, amount, sub, onDownload, disabled }) {
  return (
    <div
      className="relative rounded-2xl overflow-visible bg-white
                 border border-gray-100 shadow-md hover:shadow-lg transition"
    >
      {/* Visible badge (inside card) */}
      <span
        className="absolute top-2 right-2 z-10
                   inline-flex items-center justify-center
                   rounded-full px-3 py-1 text-[10px] font-bold tracking-wider
                   text-white bg-gradient-to-r from-indigo-500 to-purple-500 shadow"
      >
        {badge}
      </span>

      <div className="p-5 text-center">
        <div className="mx-auto mb-3 w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center border border-white/40">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M12 8c1.657 0 3-1.567 3-3.5S13.657 1 12 1 9 2.567 9 4.5 10.343 8 12 8zm0 3c-3.866 0-7 2.686-7 6v3h14v-3c0-3.314-3.134-6-7-6z" />
          </svg>
        </div>

        <h3 className="text-base font-bold text-gray-900">{title}</h3>
        <p className="mt-0.5 text-xs text-gray-600">{sub}</p>

        <div className="mt-4 relative">
          <div className="absolute -inset-0.5 rounded-lg bg-indigo-500/10 blur"></div>
          <div className="relative rounded-lg bg-gradient-to-r from-indigo-500/30 to-purple-500/30 px-4 py-3">
            <div className="text-2xl font-extrabold text-gray-900">{amount}</div>
          </div>
        </div>

        <button
          onClick={onDownload}
          disabled={disabled}
          className="mt-4 w-full rounded-lg bg-white py-2 text-sm font-bold text-indigo-600
                     hover:bg-indigo-50 disabled:bg-gray-200 disabled:text-gray-500"
        >
          ⬇️ Download
        </button>
      </div>
    </div>
  );
}

