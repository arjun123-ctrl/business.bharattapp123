// app/printing-team/page.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

/** ---------- helpers (frontend) ---------- */
const IMG_BASE = "/uploads/confirm/"; // actual S3 key prefix

// Ensure protocol and basic URL validity; also make relative -> absolute
function fixUrl(u) {
  if (!u || typeof u !== "string") return "";
  let s = u.trim().replace(/^"+|"+$/g, "");
  s = s.replace(/^https:(?!\/\/)/i, "https://").replace(/^http:(?!\/\/)/i, "http://");

  // plain filename -> /uploads/confirm/<file>
  const fileOnly = /^[A-Za-z0-9._-]+\.(svg|png|jpe?g|webp|gif)$/i;
  if (fileOnly.test(s)) s = `${IMG_BASE}${s}`;

  // normalize prefixes to the real S3 layout
  // "confirm/..." -> "/uploads/confirm/..."
  if (/^confirm\//i.test(s)) s = `/uploads/${s}`;
  // ensure leading slash for "uploads/..."
  if (/^uploads\//i.test(s)) s = `/${s}`;

  // already absolute (http/https //host, data:, blob:)
  if (/^(https?:)?\/\/|^data:|^blob:/i.test(s)) {
    return s.startsWith("//") ? `https:${s}` : s;
  }

  // Encode spaces & unicode in the path (keeps slashes)
  s = encodeURI(s);

  // Prefer a public base (S3/CF) if provided, else use browser origin
  const publicBase = "https://bharattapp-user-images.s3.ap-south-1.amazonaws.com".replace(/\/$/, "");
  const origin =
    (typeof window !== "undefined" && window.location?.origin) ||
    "https://bharattapp-user-images.s3.ap-south-1.amazonaws.com" ||
    "";

  const base = publicBase || origin;
  try {
    if (!base) return s; // leave relative when no base available
    return `${base}${s.startsWith("/") ? s : `/${s}`}`;
  } catch {
    return "";
  }
}

// Normalize confirm_img into a clean array of URLs
function normalizeConfirmImgs(raw) {
  try {
    if (typeof raw === "string") {
      const t = raw.trim();
      const looksJson = t.startsWith("{") || t.startsWith("[");
      if (looksJson) return normalizeConfirmImgs(JSON.parse(t));
      const fixed = fixUrl(raw);
      return fixed ? [fixed] : [];
    }
    if (Array.isArray(raw)) return raw.map((v) => fixUrl(String(v))).filter(Boolean);
    if (raw && typeof raw === "object") {
      // prefer url-like values
      return Object.values(raw).map((v) => fixUrl(String(v))).filter(Boolean);
    }
    return [];
  } catch {
    return [];
  }
}

const safe = (s) => String(s || "").replace(/[^\w\-]+/g, "_");

export default function PrintingTeamDashboard() {
  const [pending, setPending] = useState([]);
  const [downloaded, setDownloaded] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(new Set());
  const rowKey = (o) => o?.id;

  const fetchOrders = async () => {
    try {
      const email = Cookies.get("operation_email");
      if (!email) {
        alert("⚠️ No email found in cookies");
        setLoading(false);
        return;
      }
      const res = await fetch("/api/PrintingTeamAPI/get-confirmed-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to fetch");

      setPending(Array.isArray(data.pending) ? data.pending : []);
      setDownloaded(Array.isArray(data.downloaded) ? data.downloaded : []);
    } catch (err) {
      console.error("❌ Fetch error:", err);
      alert(err.message || "Fetch failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const pieData = useMemo(() => {
    const productCounts = {};
    pending.forEach((o) => {
      if (o?.product_name) {
        o.product_name.split(",").forEach((p) => {
          const key = p.trim();
          if (key) productCounts[key] = (productCounts[key] || 0) + 1;
        });
      }
    });
    return Object.entries(productCounts).map(([name, value], i) => ({
      name,
      value,
      color: ["#C7D2FE", "#FBCFE8", "#FEF9C3", "#E9D5FF", "#A7F3D0"][i % 5],
    }));
  }, [pending]);

  // Backend: CDR/ZIP generator
  const downloadBinary = async (imgUrlOrArray, customerName, productName) => {
    const res = await fetch("/api/PrintingTeamAPI/generate-cdr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imgUrl: imgUrlOrArray, customerName, productName }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j?.error || "Failed to generate file");
    }
    const blob = await res.blob();

    // Prefer server-provided filename (<number>_<customer>_<product>)
    const cd = res.headers.get("Content-Disposition") || "";
    const match = cd.match(/filename\*?=(?:UTF-8'')?"?([^"]+)"?/i);
    const fallback = `${safe(customerName || "order")}-${safe(productName || "art")}.cdr`;
    const filename = decodeURIComponent(match?.[1] || fallback);

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const markDownloaded = async (orderIds) => {
    const res = await fetch("/api/PrintingTeamAPI/mark-downloaded", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderIds }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "mark failed");
    return data.updated || [];
  };

  const handleDownloadSingle = async (o, allImages = false) => {
    try {
      const imgs = normalizeConfirmImgs(o?.confirm_img);
      if (imgs.length === 0) return alert("No confirm images on this row.");
      await downloadBinary(allImages ? imgs : imgs[0], o?.customer_name, o?.product_name);
      const updated = await markDownloaded([o.id]);

      setPending((prev) => prev.filter((x) => x.id !== o.id));
      setDownloaded((prev) => [
        ...(updated.length ? updated : [{ ...o, printing_downloaded_at: new Date().toISOString() }]),
        ...prev,
      ]);
      setSelected((prev) => {
        const s = new Set(prev);
        s.delete(o.id);
        return s;
      });
    } catch (e) {
      alert("❌ Download failed: " + (e?.message || e));
    }
  };

  const handleDownloadSelected = async () => {
    try {
      const selectedOrders = pending.filter((o) => selected.has(o.id));
      if (selectedOrders.length === 0) return alert("Please select at least one row.");

      const allImgs = selectedOrders.flatMap((o) => normalizeConfirmImgs(o?.confirm_img));
      if (allImgs.length === 0) return alert("Selected rows me koi confirm image nahi mila.");

      await downloadBinary(allImgs, "selected", `bundle_${allImgs.length}`);

      const ids = selectedOrders.map((o) => o.id);
      const updated = await markDownloaded(ids);

      const idSet = new Set(ids);
      setPending((prev) => prev.filter((o) => !idSet.has(o.id)));
      setDownloaded((prev) => [...updated, ...prev]);
      setSelected(new Set());
    } catch (e) {
      alert("❌ Download/mark failed: " + (e?.message || e));
    }
  };

  const allKeys = useMemo(() => pending.map((o) => o.id).filter((id) => id != null), [pending]);
  const isAllSelected = useMemo(
    () => allKeys.length > 0 && allKeys.every((k) => selected.has(k)),
    [allKeys, selected]
  );
  const toggleAll = () => setSelected((prev) => (isAllSelected ? new Set() : new Set(allKeys)));
  const toggleRow = (id) =>
    setSelected((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="min-h-screen bg-sky-100 p-6">
      <div className="grid grid-cols-1 gap-6">
        {/* Pending Orders Table */}
        <div className="bg-white rounded-xl p-6 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Confirmed Orders (Pending Download)</h3>
            <div className="flex items-center gap-3">
              <span className="text-sm bg-sky-100 px-2 py-1 rounded">Selected: {selected.size}</span>
              <button
                disabled={selected.size === 0}
                onClick={handleDownloadSelected}
                className={`px-3 py-1 rounded text-white text-sm ${
                  selected.size ? "bg-sky-600 hover:bg-sky-700" : "bg-gray-300 cursor-not-allowed"
                }`}
              >
                Download Selected (ZIP)
              </button>
            </div>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-gray-500 text-sm">
                <th className="pb-3 w-10">
                  <input type="checkbox" checked={isAllSelected} onChange={toggleAll} />
                </th>
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Business</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Product</th>
                <th className="pb-3">Confirm Img</th>
                <th className="pb-3">Download</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((o) => {
                const imgs = normalizeConfirmImgs(o?.confirm_img);
                return (
                  <tr key={o.id} className="border-t">
                    <td className="py-2">
                      <input
                        type="checkbox"
                        checked={selected.has(o.id)}
                        onChange={() => toggleRow(o.id)}
                      />
                    </td>
                    <td className="py-2">{o?.id}</td>
                    <td className="py-2">{o?.customer_name || "NA"}</td>
                    <td className="py-2">{o?.business_name || "—"}</td>
                    <td className="py-2">{o?.phone || "—"}</td>
                    <td className="py-2">{o?.product_name || "—"}</td>
                    <td className="py-2">
                      {imgs.length ? (
                        <div className="flex gap-2">
                          {imgs.map((img, i) => (
                            <img
                              key={`${img}-${i}`}
                              src={img}
                              alt="Confirm"
                              className="w-12 h-12 object-cover border rounded"
                              onError={(e) => {
                                e.currentTarget.style.opacity = "0.3";
                                e.currentTarget.title = "Image failed to load";
                              }}
                            />
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2">
                      {imgs.length ? (
                        <div className="flex gap-2 items-center flex-wrap">
                          <button
                            onClick={() => handleDownloadSingle(o, false)}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                          >
                            Download CDR
                          </button>
                          {imgs.length > 1 && (
                            <button
                              onClick={() => handleDownloadSingle(o, true)}
                              className="px-3 py-1 bg-sky-600 text-white text-xs rounded hover:bg-sky-700"
                            >
                              Download All (ZIP)
                            </button>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm overflow-x-auto">
          <h3 className="text-lg font-semibold mb-4">Downloaded Confirm Orders</h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-gray-500 text-sm">
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Product</th>
                <th className="pb-3">Downloaded At</th>
              </tr>
            </thead>
            <tbody>
              {downloaded.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="py-2">{o?.id}</td>
                  <td className="py-2">{o?.customer_name || "NA"}</td>
                  <td className="py-2">{o?.phone || "—"}</td>
                  <td className="py-2">{o?.product_name || "—"}</td>
                  <td className="py-2">
                    {o?.printing_downloaded_at
                      ? new Date(o.printing_downloaded_at).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
              {downloaded.length === 0 && (
                <tr>
                  <td className="py-3 text-gray-500" colSpan={5}>
                    No downloads yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
