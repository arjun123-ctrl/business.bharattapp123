"use client";

import { useState, useEffect } from "react";

export default function PageForDetail({ params }) {
  // dynamic param capture
  let { customerNumber } = params;

  // --- Decode & Clean Number ---
  customerNumber = decodeURIComponent(customerNumber);
  customerNumber = customerNumber.replace(/\D/g, "");

  if (customerNumber.startsWith("91") && customerNumber.length > 10) {
    customerNumber = customerNumber.slice(2);
  }
  if (customerNumber.startsWith("1") && customerNumber.length > 10) {
    customerNumber = customerNumber.slice(1);
  }

  const [biz, setBiz] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [iconsSelected, setIconsSelected] = useState([]);
  const [standeeImage, setStandeeImage] = useState(null);

  // --- API States ---
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- Product List ---
const products = [
  { name: "4 QR Digital Frosted Standee", icons: 4 },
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
  { name: "NFC Digital Business Card", icons: 1 },
  { name: "2 QR Premium Standee Black Cutout", icons: 2 },
  { name: "6QR Premium Standee", icons: 6 },
  { name: "5QR Premium Standee - Landscape", icons: 5 },
  { name: "Instagram Social Media NFC Card", icons: 1 },
  { name: "Youtube Subscribe NFC Card", icons: 1 },
  { name: "Facebook Social Media NFC QR Card", icons: 1 },
  { name: "Black Metal Card", icons: 1 },
  { name: "Google reviews PVC QR Code Standee", icons: 1 },
  { name: "4 QR Digital Vertical Standee", icons: 4 },
  { name: "3 QR Round Shape Vertical Standee", icons: 3 },
  { name: "2-in-1 QR Horizontal Standee with Payment QR", icons: 3 },
  { name: "Smart NFC 2 QR Table Top Standee - Icon Edition", icons: 2 },
  { name: "1 QR Smart Google Review Standee", icons: 1 },
];


  const allIcons = [
    "Google", "Instagram", "Facebook", "WhatsApp", "Twitter", "LinkedIn",
    "YouTube", "Snapchat", "Pinterest", "Reddit", "Telegram", "Discord",
    "Slack", "GitHub", "Dribbble", "Behance", "Figma", "Spotify",
    "Apple", "Android", "Shopify", "Amazon", "Flipkart", "Myntra",
    "Paytm", "PhonePe", "GPay", "Zoom", "Microsoft", "Notion",
    "Other"
  ];

  // --- Fetch Order from API ---
  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch("/api/get-order-by-phone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: customerNumber }),
        });

        const data = await res.json();
        if (data?.success && data.orders?.length > 0) {
          const orderData = data.orders[0];
          setOrder(orderData);

          // set existing business name & icons if present
          if (orderData.business_name) setBiz(orderData.business_name);
          if (orderData.icon) setIconsSelected(orderData.icon.split(","));

          // match product (case-insensitive)
          const matchedProduct = products.find((p) =>
            orderData.products.toLowerCase().includes(p.name.toLowerCase())
          );

          if (matchedProduct) {
            setSelectedProduct(matchedProduct);
            if (!orderData.icon) {
              setIconsSelected(Array(matchedProduct.icons).fill("Google"));
            }
          }
        }
      } catch (err) {
        console.error("Error fetching order:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [customerNumber]);

  // --- Handlers ---
  const handleProductChange = (e) => {
    const product = products.find((p) => p.name === e.target.value) || null;
    setSelectedProduct(product);
    setIconsSelected(product ? Array(product.icons).fill("Google") : []);
  };

  const handleIconChange = (index, value) => {
    const next = [...iconsSelected];
    if (value === "Other") {
      next[index] = "Other"; // show custom input
    } else {
      next[index] = value;
    }
    setIconsSelected(next);
  };

  const handleCustomIconChange = (index, customValue) => {
    const next = [...iconsSelected];
    next[index] = customValue;
    setIconsSelected(next);
  };

  const handleStandeeUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setStandeeImage(reader.result);
    reader.readAsDataURL(file);
  };

  // ✅ Save to DB via API
  const handleSave = async () => {
    try {
      const res = await fetch("/api/update-business-shopify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order?.order_name,
          businessName: biz,
          icons: iconsSelected,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("✅ Business name & icons saved!");
      } else {
        alert("❌ Failed: " + data.message);
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("❌ Error saving details");
    }
  };

  const isFourQR = selectedProduct?.name === "4 QR Digital Frosted Standee";

  return (
    <div className="p-6 bg-gray-50 min-h-screen flex flex-col md:flex-row gap-8">
      <form className="flex-1 max-w-lg bg-white rounded-xl shadow-md p-6 flex flex-col gap-4">
        <div>
          <p className="mb-2">
            Your number is <span className="font-bold">{customerNumber}</span>
          </p>

          {loading && <p>Loading order...</p>}
          {!loading && !order && (
            <p className="text-red-500">No order found for this number.</p>
          )}
          {order && (
            <div className="mb-4 text-sm space-y-1 bg-gray-50 p-3 rounded">
              <p><strong>Order ID:</strong> {order.order_name}</p>
              <p><strong>Products:</strong> {order.products}</p>
              <p><strong>Total Price:</strong> ₹{order.total_price}</p>
            </div>
          )}

          <label className="block font-semibold text-sm mb-1">Order ID</label>
          <input
            type="text"
            value={order?.order_name || ""}
            readOnly
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
          />

          <label className="block font-semibold text-sm mb-1 mt-2">Customer Number</label>
          <input
            type="text"
            value={customerNumber}
            readOnly
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
          />

          <label className="block font-semibold text-sm mb-1 mt-2">Business Name</label>
          <input
            type="text"
            value={biz}
            onChange={(e) => setBiz(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            required
          />
        </div>

        {/* Select Product */}
        <div>
          <label className="block font-semibold text-sm mb-1">Select Product</label>
          <select
            onChange={handleProductChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={selectedProduct?.name || ""}
          >
            <option value="">-- Select Product --</option>
            {products.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} ({p.icons} icons)
              </option>
            ))}
          </select>
        </div>

        {/* Select Icons */}
        {selectedProduct && (
          <div>
            <label className="block font-semibold text-sm mb-1">
              Select Icons ({iconsSelected.length})
            </label>
            <div className="grid grid-cols-2 gap-2">
              {iconsSelected.map((icon, idx) => (
                <div key={idx} className="flex gap-2">
                  <select
                    value={allIcons.includes(icon) ? icon : "Other"}
                    onChange={(e) => handleIconChange(idx, e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1"
                  >
                    {allIcons.map((ic) => (
                      <option key={ic}>{ic}</option>
                    ))}
                  </select>

                  {(icon === "Other" || !allIcons.includes(icon)) && (
                    <input
                      type="text"
                      value={!allIcons.includes(icon) ? icon : ""}
                      placeholder="Enter custom icon"
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1"
                      onChange={(e) => handleCustomIconChange(idx, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Standee Upload */}
        {isFourQR && (
          <div>
            <label className="block font-semibold text-sm mb-1">
              Upload Standee Image (used for 4 QR only)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleStandeeUpload}
              className="w-full text-sm"
            />
          </div>
        )}

        {/* Save Button */}
        <button
          type="button"
          className="mt-2 bg-orange-500 text-white rounded-lg py-2 font-semibold hover:bg-orange-600"
          onClick={handleSave}
        >
          Save Details
        </button>
      </form>
    </div>
  );
}
