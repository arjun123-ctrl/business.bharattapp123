"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import * as XLSX from "xlsx"; // ⬅️ Excel export

// date range picker (no-SSR)
const DateRange = dynamic(
  () => import("react-date-range").then((m) => m.DateRange),
  { ssr: false }
);
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const employeeMap = {
  "2001": "Vishakha",
  "2002": "Suhani",
};

// helpers
const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    isFinite(n) ? n : 0
  );
const formatRangeLabel = (s, e) => {
  if (!s && !e) return "Select date range";
  const fmt = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  if (s && !e) return fmt.format(s);
  return `${fmt.format(s)} → ${fmt.format(e)}`;
};
const hasTag = (order, code) =>
  (order.tags || "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .includes(String(code).toLowerCase());

export default function SalesEmployeeReport() {
  const [employee, setEmployee] = useState("2001");
  const [openRange, setOpenRange] = useState(false);
  const [range, setRange] = useState([
    { startDate: null, endDate: null, key: "selection" },
  ]);
  const startDate = range[0].startDate;
  const endDate = range[0].endDate;

  const [loading, setLoading] = useState(false);

  // metrics
  const [orderCount, setOrderCount] = useState(0);
  const [totalSales, setTotalSales] = useState(0);
  const [actuallyPaid, setActuallyPaid] = useState(0);
  const [outstanding, setOutstanding] = useState(0);

  // store filtered orders for Excel
  const [rowsForExcel, setRowsForExcel] = useState([]);

  const label = useMemo(
    () => formatRangeLabel(startDate, endDate),
    [startDate, endDate]
  );

  async function generate() {
    if (!employee || !startDate || !endDate) {
      alert("Please choose employee and a date range.");
      return;
    }
    setLoading(true);

    try {
      const sISO = new Date(startDate).toISOString();
      const eISO = new Date(new Date(endDate).setHours(23, 59, 59, 999)).toISOString();

      const res = await fetch(
        `/api/get-salesEmployee?status=any&start=${encodeURIComponent(
          sISO
        )}&end=${encodeURIComponent(eISO)}`
      );
      const data = await res.json();

      // ❗ cancelled/voided orders are excluded
      const rows = (data.orders || []).filter((o) => {
        const cancelled = !!o.cancelled_at;
        const voided = o.financial_status === "voided";
        const statusOk =
          o.financial_status === "paid" || o.financial_status === "partially_paid";
        return hasTag(o, employee) && !cancelled && !voided && statusOk;
      });

      let _count = 0;
      let _totalSales = 0;
      let _paid = 0;
      let _due = 0;

      // build excel rows
      const excelRows = rows.map((o) => {
        const full = parseFloat(o.total_price || 0) || 0;
        const outstanding = parseFloat(o.total_outstanding ?? 0) || 0;

        let paid = 0;
        let due = 0;
        if (o.financial_status === "paid") {
          paid = full;
          due = 0;
        } else if (o.financial_status === "partially_paid") {
          paid = full - outstanding;
          due = outstanding;
        }

        _totalSales += full;
        _paid += paid;
        _due += due;
        _count += 1;

        return {
          "Order ID": o.id,
          "Order Name": o.name,
          "Created At": new Date(o.created_at).toLocaleString("en-IN"),
          "Financial Status": o.financial_status,
          "Total Amount (₹)": full,
          "Paid Amount (₹)": paid,
          "Due Amount (₹)": due,
          "Tags": o.tags || "",
          "Currency": o.currency || "INR",
        };
      });

      setRowsForExcel(excelRows);
      setOrderCount(_count);
      setTotalSales(_totalSales);
      setActuallyPaid(_paid);
      setOutstanding(_due);
    } catch (e) {
      console.error(e);
      alert("Failed to load data. Check console for details.");
    } finally {
      setLoading(false);
    }
  }

  // ⬇️ Total orders with amounts — Excel Export
  function downloadExcel() {
    if (!rowsForExcel.length) return;

    // Optional summary row at top
    const summary = [
      {
        Summary: "TOTALS",
        Orders: orderCount,
        "Total Sales (₹)": totalSales,
        "Actually Paid (₹)": actuallyPaid,
        "Outstanding (₹)": outstanding,
      },
      {}, // blank row
    ];

    const exportRows = [...summary, ...rowsForExcel];

    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employee Sales");

    // auto column width
    const cols = Object.keys(exportRows[0] || {}).map(() => ({ wch: 18 }));
    ws["!cols"] = cols;

    XLSX.writeFile(
      wb,
      `${employeeMap[employee] || "Employee"}-sales-${new Date().toISOString().slice(0,10)}.xlsx`
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      {/* Header + controls */}
      <div className="flex flex-wrap items-center gap-3 justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-indigo-700">
          Sales Employee Report
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          {/* employee select */}
          <div className="relative">
            <select
              value={employee}
              onChange={(e) => setEmployee(e.target.value)}
              className="rounded-xl border border-indigo-200 bg-white px-4 py-2 font-semibold text-indigo-700"
            >
              {Object.entries(employeeMap).map(([code, name]) => (
                <option key={code} value={code}>
                  {name} ({code})
                </option>
              ))}
            </select>
          </div>

          {/* date range popover */}
          <div className="relative">
            <button
              onClick={() => setOpenRange((s) => !s)}
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold bg-white hover:bg-gray-50 border-indigo-200 text-indigo-700"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M8 2v2M16 2v2M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                  stroke="#4f46e5"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              {label}
            </button>

            {openRange && (
              <div className="absolute right-0 z-50 mt-2 rounded-2xl border border-gray-200 bg-white shadow-xl p-3">
                <DateRange
                  ranges={range}
                  onChange={(item) => setRange([item.selection])}
                  months={2}
                  direction="horizontal"
                  fixedHeight
                  moveRangeOnFirstSelection={false}
                  preventSnapRefocus
                  calendarFocus="backwards"
                  editableDateInputs={false}
                  rangeColors={["#4f46e5"]}
                  monthDisplayFormat="LLLL yyyy"
                  weekStartsOn={1}
                  shownDate={range[0].startDate || new Date()}
                />
                <div className="flex justify-end gap-2 pt-3">
                  <button
                    className="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50"
                    onClick={() =>
                      setRange([{ startDate: null, endDate: null, key: "selection" }])
                    }
                  >
                    Clear
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg border text-sm hover:bg-gray-50"
                    onClick={() => setOpenRange(false)}
                  >
                    Close
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700"
                    onClick={() => {
                      setOpenRange(false);
                      generate();
                    }}
                  >
                    Apply & Generate
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={generate}
            disabled={loading}
            className={`px-5 py-2 rounded-xl text-white text-sm font-semibold ${
              loading ? "bg-gray-400" : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {loading ? "Loading..." : "Generate"}
          </button>

          {/* Download Excel */}
          <button
            onClick={downloadExcel}
            disabled={!rowsForExcel.length}
            className={`px-5 py-2 rounded-xl text-indigo-700 border border-indigo-300 bg-white text-sm font-semibold hover:bg-indigo-50 disabled:opacity-50`}
            title={
              rowsForExcel.length ? "Download total orders (Excel)" : "Generate report first"
            }
          >
            ⬇ Download Excel
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          badge="EMPLOYEE"
          title={employeeMap[employee] || "—"}
          sub="Orders counted (paid + partial)"
          amount={`${orderCount} ${orderCount === 1 ? "order" : "orders"}`}
          icon="user"
        />

        <MetricCard
          badge="SALES"
          title="Total Sales"
          sub="Full amounts (paid + partial)"
          amount={inr(totalSales)}
          icon="coins"
        />

        <MetricCard
          badge="PAID"
          title="Actually Paid"
          sub="Amount received"
          amount={inr(actuallyPaid)}
          icon="wallet"
        />

        <MetricCard
          badge="DUE"
          title="Outstanding on Partials"
          sub="Still to collect"
          amount={inr(outstanding)}
          icon="clock"
        />
      </div>
    </div>
  );
}

/* ---- small pretty card ---- */
function MetricCard({ badge, title, sub, amount, icon = "user" }) {
  const Icon = () => {
    switch (icon) {
      case "wallet":
        return (
          <svg className="h-6 w-6 text-indigo-600" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 7h14a4 4 0 1 1 0 8H3V7Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M17 12h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case "coins":
        return (
          <svg className="h-6 w-6 text-indigo-600" viewBox="0 0 24 24" fill="none">
            <ellipse cx="12" cy="6" rx="8" ry="3" stroke="currentColor" strokeWidth="2" />
            <path
              d="M4 6v6c0 1.657 3.582 3 8 3s8-1.343 8-3V6"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M4 12v6c0 1.657 3.582 3 8 3s8-1.343 8-3v-6"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        );
      case "clock":
        return (
          <svg className="h-6 w-6 text-indigo-600" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      default:
        return (
          <svg className="h-6 w-6 text-indigo-600" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 8c1.657 0 3-1.567 3-3.5S13.657 1 12 1 9 2.567 9 4.5 10.343 8 12 8zm0 3c-3.866 0-7 2.686-7 6v3h14v-3c0-3.314-3.134-6-7-6z"
              fill="currentColor"
            />
          </svg>
        );
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-white border border-white/10 shadow-md hover:shadow-lg transition">
      <div className="absolute -top-2 -right-2 bg-gradient-to-r from-indigo-500 to-purple-500 py-1 px-3 rounded-full shadow text-white text-[10px] font-bold tracking-wider">
        {badge}
      </div>

      <div className="p-5 text-center">
        <div className="mx-auto mb-3 w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
          <Icon />
        </div>

        <h3 className="text-base font-bold text-gray-900">{title}</h3>
        <p className="text-xs text-gray-600 mt-0.5">{sub}</p>

        <div className="mt-4 relative">
          <div className="absolute -inset-0.5 bg-indigo-500/10 blur rounded-lg"></div>
          <div className="relative bg-gradient-to-r from-indigo-500/20 to-purple-500/20 px-4 py-3 rounded-lg">
            <div className="text-2xl font-extrabold text-gray-900">{amount}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
