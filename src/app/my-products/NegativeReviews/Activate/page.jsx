"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useUser } from "@/context/UserContext";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Watch } from "react-loader-spinner";
import { HiPlusCircle, HiMinusCircle } from "react-icons/hi2";
import Loading from "@/app/components/loading";

export default function PlanCard() {
  const { user } = useUser();
  const user_id = user?.user_id;

  const [products, setProducts] = useState([]);
  const [premiumProductIds, setPremiumProductIds] = useState([]);
  const [packName, setPackName] = useState("");
  const [maxPremiumLimit, setMaxPremiumLimit] = useState(0);
  const [packExpiryDate, setPackExpiryDate] = useState("");
  const [loading, setLoading] = useState(true);

  const isStandee = (type) =>
    typeof type === "string" && type.toLowerCase().startsWith("standee");

  const fetchPremiumData = async () => {
    try {
      const premiumRes = await axios.post("/api/users_premium_Data", {
        id: user_id,
      });
      const userDetails = premiumRes.data?.userDetails;

      if (userDetails?.product_list) {
        const ids = userDetails.product_list
          .split(",")
          .map((item) => parseInt(item.trim(), 10))
          .filter((id) => !isNaN(id));
        setPremiumProductIds(ids);
      }

      if (userDetails?.pack_name) {
        const name = userDetails.pack_name;
        setPackName(name);

        const planLimits = {
          rise: 3,
          spark: 7,
          edge: 12,
        };

        setMaxPremiumLimit(planLimits[name.toLowerCase()] || 0);
      }

      if (userDetails?.expiration_date) {
        setPackExpiryDate(userDetails.expiration_date);
      }
    } catch (error) {
      console.error("Error fetching premium data:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.post("/api/user-api/get-products", {
        id: user_id,
      });
      setProducts(res.data.products || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([fetchProducts(), fetchPremiumData()]);
      setLoading(false);
    };
    if (user_id) fetchData();
  }, [user_id]);

  const premiumProducts = products.filter(
    (p) => premiumProductIds.includes(p.id) && isStandee(p.type)
  );

  const nonPremiumProducts = products.filter(
    (p) => !premiumProductIds.includes(p.id) && isStandee(p.type)
  );

  const remainingSlots = maxPremiumLimit - premiumProducts.length;

  const handleAddToPremium = async (product_id) => {
    if (remainingSlots <= 0) {
      toast.error("You have reached your premium product limit.");
      return;
    }
    try {
      const res = await axios.post("/api/add-product-to-premium", {
        user_id,
        product_id,
      });
      if (res.data.success) {
        toast.success("Product added to Premium!");
        window.location.reload();
      } else {
        toast.error(res.data.message || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Failed to add product to premium list.");
    }
  };

  const handleRemoveFromPremium = async (product_id) => {
    try {
      const res = await axios.post("/api/remove-product-from-premium", {
        user_id,
        product_id,
      });
      if (res.data.success) {
        toast.success("Product removed from Premium!");
        window.location.reload();
      } else {
        toast.error(res.data.message || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Failed to remove product from premium list.");
    }
  };

  const renderProductCard = (product, isPremium = false) => {
    const productType = product.type || "Unknown";
    return (
      <div className="relative flex flex-col justify-center overflow-hidden group">
        <div className="transition-all duration-500 ease-in-out ring-1 ring-gray-200 bg-white p-8 pt-12 pb-10 shadow-xl sm:mx-auto sm:max-w-sm sm:rounded-lg w-full group-hover:bg-blue-100 group-hover:rounded-3xl">
          <div className="relative z-10">
            <p className="text-base font-semibold text-gray-800 group-hover:text-gray-900">
               {(product.nick_name || product.product_name).toUpperCase()}
            </p>
            <p className="text-xs text-gray-400 group-hover:text-gray-600">
              Date Purchased: {new Date(product.date_created).toDateString()}
            </p>
            <p className="text-sm text-gray-600 mt-1 mb-4 group-hover:text-gray-800">
              Type: {productType}
            </p>
            <button
              className={`w-full py-2 rounded-md flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-500 ease-in-out group-hover:bg-blue-500 group-hover:text-white group-hover:rounded-xl
                ${
                  isPremium
                    ? "bg-red-100 text-red-700 hover:bg-red-200"
                    : "bg-green-100 text-green-700 hover:bg-green-200"
                }`}
              onMouseEnter={(e) =>
                e.currentTarget.parentElement.parentElement.classList.add(
                  "hovered"
                )
              }
              onMouseLeave={(e) =>
                e.currentTarget.parentElement.parentElement.classList.remove(
                  "hovered"
                )
              }
              onClick={() =>
                isPremium
                  ? handleRemoveFromPremium(product.id)
                  : handleAddToPremium(product.id)
              }
            >
              {isPremium ? (
                <HiMinusCircle className="text-lg" />
              ) : (
                <HiPlusCircle className="text-lg" />
              )}
              {isPremium ? "Remove" : "Add"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen bg-gray-100 ">
      <CustomerNavBar />
      <ToastContainer />

      {loading ? (
        <div >
           <Loading />
        </div>

      ) : (
        <div className="max-w-7xl mx-auto mt-12 px-4 py-6">
          <div className="bg-gradient-to-r from-blue-100 via-white to-blue-100 rounded-2xl shadow-lg p-6 mb-10 border border-blue-300">
            <h1 className="text-2xl font-bold text-blue-800 mb-2">
              Premium Plan Overview
            </h1>
            {packName && (
              <>
                <p className="text-gray-700 text-sm mb-1">
                  <strong>Plan:</strong>{" "}
                  <span className="text-blue-800 font-semibold">
                    {packName}
                  </span>
                </p>
                <p className="text-gray-600 text-sm mb-1">
                  <strong>Expires On:</strong>{" "}
                  {new Date(packExpiryDate).toDateString()}
                </p>
              </>
            )}
            <p className="text-gray-700 text-sm">
              <strong>Premium Used:</strong> {premiumProducts.length} /{" "}
              {maxPremiumLimit}
            </p>
            {remainingSlots > 0 ? (
              <p className="text-green-600 mt-1 text-sm">
                You can add {remainingSlots} more product(s).
              </p>
            ) : (
              <p className="text-red-500 mt-1 text-sm">
                You have reached your premium product limit.
              </p>
            )}
          </div>

          <div className="mb-10">
            <h2 className="text-xl font-bold text-blue-600 mb-4">
              Premium Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {premiumProducts.length > 0 ? (
                premiumProducts.map((product) =>
                  renderProductCard(product, true)
                )
              ) : (
                <p className="text-gray-500">
                  No premium standee products available.
                </p>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Other Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {nonPremiumProducts.length > 0 ? (
                nonPremiumProducts.map((product) =>
                  renderProductCard(product, false)
                )
              ) : (
                <p className="text-gray-500">
                  No other standee products available.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
