// /src/app/track/page.jsx
"use client";

import { useEffect, useState } from "react";

/** tiny helpers (unchanged API shape) */
const clean4 = (v = "") => v.replace(/\D/g, "").slice(-4);

export default function TrackOrderPage() {
  const [code, setCode] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // kick off entrance animations after first paint
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setData(null);

    if (!code || code.length < 3) {
      setErr("Please enter last 4 digits");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode: code }),
      });
      const j = await res.json();
      if (!res.ok || !j.success) {
        setErr(j.message || "Order not found");
        return;
      }
      setData(j);
    } catch {
      setErr("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD]">
      {/* header */}
      <div className="mx-auto max-w-5xl px-5 pt-10 pb-4 text-center">
        <div className={`mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200 transition-all ${mounted ? "animate-pop" : "opacity-0"}`}>
          <span className="block h-2 w-2 rounded-full bg-orange-500" />
        </div>
        <h1 className={`mt-4 text-4xl font-extrabold tracking-tight text-[#163b6b] sm:text-5xl ${mounted ? "animate-fadeUp" : "opacity-0"}`}>
          Your order status
        </h1>
        <p className={`mt-2 text-[15px] text-slate-500 ${mounted ? "animate-fadeUp delay-100" : "opacity-0"}`}>
          All steps in one clean view. Enter the last 4 digits of your order number.
        </p>
      </div>

      {/* glass card */}
      <div className="mx-auto mb-14 max-w-5xl px-4">
        <div className="rounded-3xl border border-[#eef1f6] bg-white/90 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur">
          {/* form */}
          <form onSubmit={onSubmit} className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <input
              value={code}
              onChange={(e) => setCode(clean4(e.target.value))}
              placeholder="Last 4 digits (e.g. 1049)"
              className="h-12 w-full max-w-xs rounded-full border border-gray-200 bg-white px-5 text-[15px] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
            <button
              disabled={loading || !code}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ff6a00] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(255,122,26,0.35)] transition hover:shadow-[0_10px_26px_rgba(255,122,26,0.45)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="transition group-hover:-translate-y-0.5">{loading ? "Checking…" : "Track"}</span>
              {!loading && (
                <svg className="h-4 w-4 -mr-0.5 transition group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              )}
            </button>
          </form>

          {err && <p className="mt-3 text-center text-sm font-medium text-rose-600">{err}</p>}

          {/* TIMELINE ONLY (those two big cards are removed) */}
          {data && (
            <>
              <header className="mt-8 mb-6 text-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#f6f8fc] px-4 py-2 text-sm text-slate-600 ring-1 ring-[#ecf0f6]">
                  <span className="inline-block h-2 w-2 rounded-full bg-orange-500" />
                  <strong className="font-semibold text-[#163b6b]">Order</strong>
                  <span className="text-[#163b6b]">{data.order_name}</span>
                  <span className="text-slate-400">•</span>
                  <span>Phone: <span className="font-medium text-[#163b6b]">{data.phone || "—"}</span></span>
                </div>
              </header>

              {/* horizontal stepper */}
              <StepperAnimated steps={data.steps} />

              {/* quick chips (kept minimal & on brand) */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                {Object.entries(data.summary).map(([k, v], i) => (
                  <span
                    key={k}
                    className={`rounded-full px-4 py-1.5 text-[13px] font-medium ring-1 transition ${
                      v
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-slate-50 text-slate-600 ring-slate-200"
                    } ${mounted ? "animate-fadeUp" : "opacity-0"}`}
                    style={{ animationDelay: `${200 + i * 60}ms` }}
                  >
                    {k.replace(/_/g, " ")}: {v ? "Yes" : "No"}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* animations */}
      <style jsx global>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pop {
          0% { opacity: 0; transform: scale(.6); }
          60% { opacity: 1; transform: scale(1.08); }
          100% { transform: scale(1); }
        }
        .animate-fadeUp { animation: fadeUp .5s ease forwards; }
        .animate-pop    { animation: pop .5s cubic-bezier(.2,.9,.3,1) forwards; }
        .delay-100 { animation-delay: .1s }
        .delay-150 { animation-delay: .15s }
      `}</style>
    </div>
  );
}

/** ------------------------------------------------------------------ */
/** Big, animated, hoverable timeline — labels are large & prominent   */
/** States expected per step: "done" | "current" | "pending"           */
/** ------------------------------------------------------------------ */
function StepperAnimated({ steps = [] }) {
  // fall back labels (and ensure exactly 7 like your design)
  const labels = [
    "Order Confirmed",
    "Detail Filled",
    "User Created + Order Added",
    "Order Picked",
    "Design Confirmed",
    "Printing",
    "Dispatched",
  ];

  const normalized =
    steps.length === 7
      ? steps
      : labels.map((label, i) => ({
          key: label.toLowerCase().replace(/\s+/g, "_"),
          label,
          state: i === 0 ? "current" : "pending",
        }));

  return (
    <div className="relative mx-auto mt-4 max-w-4xl">
      {/* connector line */}
      <div className="pointer-events-none absolute left-0 right-0 top-6 mx-6 hidden h-1 rounded-full bg-[#eef2f7] sm:block" />
      <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-7">
        {normalized.map((s, idx) => {
          const done = s.state === "done";
          const current = s.state === "current";
          return (
            <div
              key={s.key}
              className="group relative flex flex-col items-center"
              style={{ animationDelay: `${100 + idx * 70}ms` }}
            >
              {/* connector progress (between dots) */}
              {idx > 0 && (
                <div
                  className={`pointer-events-none absolute left-[-50%] right-[50%] top-6 hidden h-1 rounded-full sm:block ${
                    done ? "bg-gradient-to-r from-[#ff7a1a] to-[#ff6a00]" : "bg-[#eef2f7]"
                  }`}
                />
              )}

              {/* dot */}
              <div
                className={[
                  "z-10 flex h-12 w-12 items-center justify-center rounded-full ring-8 ring-white transition-all",
                  done
                    ? "bg-gradient-to-b from-[#ff7a1a] to-[#ff6a00] text-white shadow-[0_8px_20px_rgba(255,122,26,.35)]"
                    : current
                    ? "bg-white text-[#ff6a00] ring-2 ring-[#ffd6bf]"
                    : "bg-[#eef2f7] text-slate-400 ring-0",
                  "group-hover:scale-[1.06]",
                ].join(" ")}
              >
                {done ? (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-10" />
                  </svg>
                ) : current ? (
                  <div className="relative">
                    <span className="absolute -inset-2 animate-ping rounded-full bg-orange-300/50" />
                    <span className="relative block h-2.5 w-2.5 rounded-full bg-[#ff6a00]" />
                  </div>
                ) : (
                  <span className="block h-2 w-2 rounded-full bg-slate-400" />
                )}
              </div>

              {/* label */}
              <div
                className={[
                  "mt-3 text-center leading-snug transition",
                  "text-[15px] sm:text-base md:text-lg font-semibold",
                  done || current ? "text-[#163b6b]" : "text-slate-500",
                  "group-hover:text-[#0f2a4e]",
                  "animate-fadeUp",
                ].join(" ")}
              >
                {s.label}
              </div>

              {/* sub-state */}
              <div className="mt-0.5 text-xs text-slate-500">
                {done ? "Completed" : current ? "In progress" : "Pending"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
