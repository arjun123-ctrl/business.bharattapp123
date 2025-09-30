"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import Link from "next/link";
import UserRedirectModal from "@/app/components/UserRedirectModal";
import NickNameOfProduct from "@/app/components/NickNameOfProduct";
import Joyride from "react-joyride";

const ProductsPage = ({ products, urls }) => {
  const [username, setUsername] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [urlData, setUrlData] = useState([]);
  const [nickModalOpen, setNickModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [mounted, setMounted] = useState(false);
  const [runTour, setRunTour] = useState(false);

  const steps = [
    {
      target: "#product-search",
      content: "Use this search box to quickly find your product by name or nickname.",
    },
    {
      target: ".product-card",
      content: "These are your digital products. Click on actions like Manage QR or Nickname to customize.",
    },
    {
      target: ".nickname-btn",
      content: "Click here to assign or change the nickname of a product.",
    },
    {
      target: ".manage-btn",
      content: "Use this button to Change a QR Code Links.",
    },
  ];

  const handleOpen = (id) => {
    const filteredURL = urls.filter((url) => url.product_id === id);
    setUrlData(filteredURL);
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    window.location.reload();
  };

  const openNickModal = (product) => {
    setSelectedProduct(product);
    setNickModalOpen(true);
  };

  const closeNickModal = () => {
    setNickModalOpen(false);
    setSelectedProduct(null);
  };

  useEffect(() => {
    setUsername(Cookies.get("user_name"));
    setMounted(true);
    const tourSeen = Cookies.get("product_tour_seen");
    if (!tourSeen) {
      setRunTour(true);
      Cookies.set("product_tour_seen", "true", { expires: 365 });
    }
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredProducts(products);
    } else {
      const lower = searchTerm.toLowerCase();
      const filtered = products.filter((product) =>
        (product.nick_name || product.product_name).toLowerCase().includes(lower)
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  return (
    <div className="bg-[#f8fafc] min-h-screen py-12 px-4">
      {mounted && (
        <Joyride
          steps={steps}
          run={runTour}
          continuous
          scrollToFirstStep
          showSkipButton
          styles={{
            options: {
              zIndex: 10000,
              primaryColor: "#0D2B7F",
              backgroundColor: "#ffffff",
              textColor: "#333",
            },
          }}
        />
      )}

      <CustomerNavBar />
      <main className="pt-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900">
            Fresh <span className="text-blue-600">Perspectives</span> from Our Products
          </h1>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            Manage your digital products and explore your QR-enabled assets efficiently and securely.
          </p>
        </div>

        <div className="mb-6 flex justify-center">
          <input
            id="product-search"
            type="text"
            placeholder="Search by product name"
            className="border px-4 py-2 rounded-md shadow-sm w-full max-w-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {filteredProducts.length === 0 ? (
            <p className="text-center text-gray-500 col-span-full">No products found.</p>
          ) : (
            filteredProducts.map((product) => {
              let productType = "";
              if (product.type.startsWith("standee")) {
                const lastDigit = product.type.slice(-1);
                productType = `standee - ${lastDigit} QR`;
              } else if (product.type === "vcard") {
                productType = "vcard";
              } else if (product.type === "business") {
                productType = "business card";
              } else {
                productType = product.type;
              }

              return (
                <div
                  key={product.id}
                  className="product-card cursor-pointer bg-white border rounded-xl p-6 shadow-md transition duration-300 hover:bg-sky-100 hover:scale-[1.02] hover:shadow-lg"
                >
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                    <span className="text-blue-600 font-semibold uppercase text-base">{productType}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openNickModal(product);
                      }}
                      className="nickname-btn bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                    >
                      NickName
                    </button>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {(product.nick_name || product.product_name).toUpperCase()}
                  </h3>
                  <p className="text-lg text-gray-700 mb-4">
                    Product Type: {productType}
                  </p>
                  {product.type !== "business" ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpen(product.id);
                      }}
                      className="manage-btn bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                    >
                      Manage QRS
                    </button>
                  ) : (
                    <Link
                      href={`ManageProfiles?u=${product.user_id}&p=${product.id}`}
                      className="manage-btn inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Manage Profile
                    </Link>
                  )}
                </div>
              );
            })
          )}
        </div>

        {modalOpen && <UserRedirectModal urls={urlData} onClose={handleClose} />}
        {nickModalOpen && selectedProduct && (
          <NickNameOfProduct product={selectedProduct} onClose={closeNickModal} />
        )}
      </main>
    </div>
  );
};

export default ProductsPage;