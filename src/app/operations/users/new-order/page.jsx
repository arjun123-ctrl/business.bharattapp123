"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "@/app/components/Navbar";
import Product from "@/app/components/Product";
import { toast } from "react-toastify";
import LoadingScreen from "@/app/components/LoadingScreen";

import Cookies from "js-cookie";

export default function CreateOrder(params) {
  const { userid, business_name, name } = params["searchParams"];
  const operation_name = Cookies.get("operation_name");

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const [orderDate, setOrderDate] = useState(getTodayDate()); // Date picker state
  const [orderSource, setOrderSource] = useState(""); // Order source state (WhatsApp or Website)
  const [products, setProducts] = useState([
    { type: "", product_name: "", quantity: 1 },
  ]);
  const [loading, setLoading] = useState(false);
  const [total_amount, setTotalAmount] = useState();
  const [pending_amount, setPendingAmount] = useState();
  const [paid_amount, setPaidAmout] = useState();
  const [delivery_address, setDelivery_address] = useState("");

  const handleProductChange = (index, e) => {
    const updatedProducts = [...products];
    updatedProducts[index][e.target.name] = e.target.value;
    setProducts(updatedProducts);
  };

  // Add new product entry
  const addProduct = () => {
    setProducts([...products, { type: "", product_name: "", quantity: 1 }]);
  };

  // Remove product entry
  const removeProduct = (index) => {
    const updatedProducts = products.filter((_, i) => i !== index);
    setProducts(updatedProducts);
  };

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();
    let userId = parseInt(userid);
    const res = await axios.post("/api/get-orders", {
      userId,
      business_name,
      orderDate, // Added orderDate
      orderSource,
      paid_amount: paid_amount ? paid_amount : 0,
      total_amount: total_amount ? total_amount : 0,
      pending_amount: pending_amount ? pending_amount : 0,
      delivery_address,
      products,
      name,
      operation_name,
    });

    const data = res["data"];
    if (res.status == 200) {
      toast.success(`User inserted with ID: ${data.id}`);
      setLoading(false);
      window.location.reload();
    } else {
      // console.log(res);
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoadingScreen />}
      <Navbar />
      <div className="md:flex justify-center min-h-screen text-black bg-white">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded h-full w-[80%]"
        >
          <h1 className="text-black text-2xl font-bold mb-4">Create Order</h1>

          {/* Date Picker Field */}
          <label htmlFor="orderDate" className="block mb-2 font-semibold">
            Order Date
          </label>
          <input
            type="date"
            id="orderDate"
            value={orderDate}
            onChange={(e) => setOrderDate(e.target.value)}
            className="border border-gray-300 p-2 mb-4 rounded w-full"
            required
          />

          {/* Order Source Dropdown */}
          <label htmlFor="orderSource" className="block mb-2 font-semibold">
            Order Source *
          </label>
          <select
            id="orderSource"
            value={orderSource}
            onChange={(e) => setOrderSource(e.target.value)}
            className="border border-gray-300 p-2 mb-4 rounded w-full"
            required
          >
            <option value="">Select Order Source</option>
            <option value="Shopify">Shopify</option>
            <option value="Amazon">Amazon</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Website">Website</option>
            <option value="Instagram">Instagram</option>
            <option value="Direct Call">Direct Call</option>
            <option value="Reference">Reference</option>
          </select>
          <label htmlFor="orderSource" className="block mb-2 font-semibold">
            Delivery Address
          </label>
          <input
            type="text"
            placeholder="Enter Delivery Address"
            value={delivery_address}
            onChange={(e) => setDelivery_address(e.target.value)}
            className="border border-gray-300 p-2 mb-4 rounded w-full"
          />
          <input
            type="number"
            placeholder="Total Amount "
            value={total_amount}
            onChange={(e) => setTotalAmount(e.target.value)}
            className="border border-gray-300 p-2 mb-4 rounded w-full"
            onWheel={(e) => e.target.blur()}
          />
          <input
            type="number"
            placeholder="Paid Amount"
            value={paid_amount}
            onChange={(e) => setPaidAmout(e.target.value)}
            className="border border-gray-300 p-2 mb-4 rounded w-full"
            onWheel={(e) => e.target.blur()}
          />
          <input
            type="number"
            placeholder="Pending Amount"
            value={pending_amount}
            onChange={(e) => setPendingAmount(e.target.value)}
            className="border border-gray-300 p-2 mb-4 rounded w-full"
            onWheel={(e) => e.target.blur()}
          />

          <h2 className="text-black text-2xl font-bold mb-4">Add Product</h2>

          {/* Dynamic Product Form Fields */}
          {products.map((product, index) => (
            <Product
              key={index}
              business_name={business_name}
              index={index}
              product={product}
              handleProductChange={handleProductChange}
              removeProduct={removeProduct}
            />
          ))}

          <div className="flex gap-4 w-full justify-between">
            <button
              className="basis-1/2 bg-blue-500 text-white pl-4 pr-4 pb-2 pt-2 rounded hover:bg-blue-600 transition"
              onClick={addProduct}
              type="button"
            >
              Add ➕
            </button>
            <button
              type="submit"
              className="basis-1/2 bg-green-500 text-white pl-4 pr-4 pb-2 pt-2 rounded hover:bg-blue-600 transition"
            >
              Submit ✅
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
