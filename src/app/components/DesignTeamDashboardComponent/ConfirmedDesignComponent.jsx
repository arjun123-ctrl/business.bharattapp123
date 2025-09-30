"use client";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

export default function ConfirmedDesignComponent() {
  const [orders, setOrders] = useState([]);

  const fetchConfirmed = async () => {
    try {
      const email = Cookies.get("operation_email");
      if (!email) {
        alert("⚠️ No email found in cookies");
        return;
      }

      const res = await fetch("/api/DesignTeamAPI/get-confirmed-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error("❌ Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchConfirmed();
  }, []);

  return (
    <div className="p-4">
      <h2 className="font-bold text-lg mb-2">My Confirmed Orders</h2>
      {orders.length === 0 ? (
        <p>No confirmed orders found.</p>
      ) : (
        <table className="min-w-full border text-sm">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-3 py-2 text-left">ID</th>
              <th className="px-3 py-2 text-left">Order</th>
              <th className="px-3 py-2 text-left">Customer</th>
              <th className="px-3 py-2 text-left">Phone</th>
              <th className="px-3 py-2 text-left">Product</th>
              <th className="px-3 py-2 text-left">Icons</th>
              <th className="px-3 py-2 text-left">Confirm Img</th>
              <th className="px-3 py-2 text-left">Status</th>
              <th className="px-3 py-2 text-left">Captured By</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              // normalize customer name
              let customer =
                o.customer_name && o.customer_name.includes("@")
                  ? "NA"
                  : o.customer_name || "NA";

              // split products
              const productsArr = o.product_name
                ? o.product_name.split(",").map((p) => p.trim())
                : [];

              // normalize icons (nested arrays for each product)
              let iconsArr = [];
              try {
                iconsArr = JSON.parse(o.icon);
                if (!Array.isArray(iconsArr)) iconsArr = [iconsArr];
              } catch {
                iconsArr = o.icon ? [o.icon.split(",")] : [];
              }

              // normalize confirm images (per product index)
              let confirmImgs = {};
              try {
                confirmImgs = typeof o.confirm_img === "string"
                  ? JSON.parse(o.confirm_img)
                  : o.confirm_img || {};
              } catch {
                confirmImgs = {};
              }

              return productsArr.map((prod, pIndex) => (
                <tr key={`${o.id}-${pIndex}`} className="border-t">
                  {/* Show order info only for first product */}
                  {pIndex === 0 && (
                    <>
                      <td rowSpan={productsArr.length} className="px-3 py-2">
                        {o.id}
                      </td>
                      <td rowSpan={productsArr.length} className="px-3 py-2">
                        {o.order_name}
                      </td>
                      <td rowSpan={productsArr.length} className="px-3 py-2">
                        {customer}
                      </td>
                      <td rowSpan={productsArr.length} className="px-3 py-2">
                        {o.phone || "—"}
                      </td>
                    </>
                  )}

                  {/* Product */}
                  <td className="px-3 py-2">{prod}</td>

                  {/* Icons per product */}
                  <td className="px-3 py-2">
                    {iconsArr[pIndex] && iconsArr[pIndex].length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {iconsArr[pIndex].map((ic, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                          >
                            {String(ic).trim()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  {/* Confirm Img per product */}
                  <td className="px-3 py-2">
                    {confirmImgs[pIndex] ? (
                      <img
                        src={confirmImgs[pIndex]}
                        alt="Confirm"
                        className="w-16 h-16 object-cover border rounded"
                      />
                    ) : (
                      <span className="text-gray-400">No Img</span>
                    )}
                  </td>

                  {/* Show status & captured_by only once per order */}
                  {pIndex === 0 && (
                    <>
                      <td
                        rowSpan={productsArr.length}
                        className="px-3 py-2 text-blue-600 font-medium"
                      >
                        {o.order_status}
                      </td>
                      <td rowSpan={productsArr.length} className="px-3 py-2">
                        {o.captured_by}
                      </td>
                    </>
                  )}
                </tr>
              ));
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
