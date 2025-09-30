"use client";

import QRCanvas from "@/app/components/QRCanvas";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useEffect } from "react";
import { useUser } from "../../context/UserContext";

export default function PurchasedProducts({
  product,
  productType,
  urls,
  count,
  handleOpen,
  privellage = "",
  setData,
  func = () => {},
}) {

  const { user } = useUser();
  const [trackingId, setTrackingId] = useState(product.tracking_id);
  const [productName, setProductName] = useState(product.product_name);
  const [quant, setQuant] = useState(product?.quantity);

  useEffect(() => {
    console.log("User ID from context:", user?.user_id);
  }, [user]);

  useEffect(() => {
    if (user?.user_id) {
      console.log("User ID from context hai:", user.user_id);
    }
  }, [user]);

  const handleUpdateTrackingId = async () => {
    const res = await axios.post("/api/update-products", {
      tracking_id: trackingId,
      product_name: productName,
      quantity: quant,
      id: product.id,
    });
    // console.log(res);
    if (res.data.message === "product updated successfully") {
      toast.success("tracking id updated successfully!");
      window.location.reload(); 
    } else {
      toast.error("Failed to update tracking_id");
    }
  };

  return (
    <div
      className={`p-2 mt-2 border-2 shadow-lg mb-4 ${
        product.is_deleted == 1 ? "bg-red-600" : ""
      }`}
    >
      <div className="flex items-center mt-4 mb-2 p-2 rounded-md text-white bg-black justify-between">
        <h3 className="text-xl font-semibold ">{`Product ${count + 1}`}</h3>
        {privellage != "" && (
          <button
            className="p-2 bg-red-600 rounded-lg"
            onClick={() => func(product.id)}
          >
            Delete
          </button>
        )}
      </div>
      <table className="min-w-full border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 px-4 py-2">Product Type</th>
            <th className="border border-gray-300 px-4 py-2">Product Name</th>
            <th className="border border-gray-300 px-4 py-2">NickName</th>
            <th className="border border-gray-300 px-4 py-2">Purchased Date</th>
            <th className="border border-gray-300 px-4 py-2">Tracking ID</th>

            <th className="border border-gray-300 px-4 py-2">Quantity</th>
          </tr>
        </thead>
        <tbody>
          <tr key={product.id}>
            <td className="border border-gray-300 px-4 py-2">{product.type}</td>
            <td className="border border-gray-300 px-4 py-2">
              <input
                className="text-black w-full"
                defaultValue={productName}
                placeholder="Enter Tracking ID"
                onChange={(e) => setProductName(e.target.value)}
                type="text"
              />
            </td>
            <td className="border border-gray-300 px-4 py-2">
              {product.nick_name || (
                <span className="text-gray-400">No nickname</span>
              )}
            </td>

            <td className="border border-gray-300 px-4 py-2">
              {new Date(product.date_created).toLocaleDateString("en-US", {
                weekday: "long", // Full name of the day
                year: "numeric", // Full year
                month: "long", // Full name of the month
                day: "numeric", // Day of the month
              })}
            </td>
            <td className="border border-gray-300 px-4 py-2">
              <div className="flex gap-2">
                <input
                  className="text-black border-2"
                  defaultValue={trackingId}
                  placeholder="Enter Tracking ID"
                  onChange={(e) => setTrackingId(e.target.value)}
                  type="text"
                />
              </div>
            </td>
            <td className="border border-gray-300 px-4 py-2">
              <input
                className="text-black"
                defaultValue={quant}
                placeholder="Quantity"
                onChange={(e) => setQuant(e.target.value)}
                type="number"
                onWheel={(e) => e.target.blur()}
              />
            </td>
            <td className="border border-gray-300 px-4 py-2">
              <button
                className="bg-green-100 px-4 py-2 rounded-md cursor-pointer border-2"
                onClick={handleUpdateTrackingId}
              >
                save
              </button>
            </td>
            {product.type.includes("standee") && (
              <td className="border border-gray-300 px-4 py-2">
                <button
                  className="bg-green-100 px-4 py-2 rounded-md cursor-pointer border-2"
                  onClick={() => {
                    setData(product.type, urls);
                  }}
                >
                  Design Standee
                </button>
              </td>
            )}
          </tr>
        </tbody>
      </table>

      <h2 className="text-xl font-semibold mt-4 mb-2">
        {`Product ${count + 1}`} URL
      </h2>
      {urls.length > 0 ? (
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr>
              <th className="border border-gray-300 px-4 py-2">URL</th>
              <th className="border border-gray-300 px-4 py-2">Active</th>
              <th className="border border-gray-300 px-4 py-2">Redirect URL</th>
              <th className="border border-gray-300 px-4 py-2">App name</th>
              {productType != "business" && (
                <th className="border border-gray-300 px-4 py-2">Edit</th>
              )}
              <th className="border border-gray-300 px-4 py-2">QR</th>
            </tr>
          </thead>
          <tbody>
            {urls.map((url) => (
              <tr key={url.id}>
                <td className="border border-gray-300 px-4 py-2">{url.url}</td>
                <td className="border border-gray-300 px-4 py-2">
                  {url.active ? "Yes" : "No"}
                </td>
                <td className="border border-gray-300 px-4 py-2 break-words whitespace-normal max-w-xs text-blue-600">
                  {url.redirect_url}
                </td>

                <td className="border border-gray-300 px-4 py-2">
                  {url.app_name}
                </td>
                {productType != "business" && (
                  <td className="border border-gray-300 px-4 py-2">
                    <img
                      onClick={() =>
                        handleOpen(
                          url.redirect_url,
                          url.id,
                          url.app_name,
                          url.url
                        )
                      }
                      className="w-[10%] min-w-[30px]"
                      src="/edit.png"
                      alt=""
                    />
                  </td>
                )}
                {productType != "business" ? (
                  <td className="border border-gray-300 px-4 py-2">
                    <QRCanvas
                      qrname={product.product_name}
                      app_name={url.app_name}
                      url={`${window.location.origin}/R?id=${url.url}&owner=${product.product_name}&app=${url.app_name}`}
                    />
                  </td>
                ) : (
                  <td className="border border-gray-300 px-4 py-2">
                    <QRCanvas
                      qrname={product.product_name}
                      app_name={url.app_name}
                      url={`${window.location.origin}${url.url}`}
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No associated URLs found.</p>
      )}
    </div>
  );
}
