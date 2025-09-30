"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import Loading from "@/app/components/loading";

const NegativeReviewsMainPage = ({ reviews, premiumData }) => {
  const [enrichedReviews, setEnrichedReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("en-GB", options);
  };
 console.log("NegativeReviewsMainPage", reviews);
  useEffect(() => {
    const fetchProductDetails = async () => {
      const updated = await Promise.all(
        reviews.map(async (review) => {
          try {
            const res = await axios.post("/api/get-reviewprod-data", {
              product_id: review.prod_id,
            });

            return {
              ...review,
              productDetails: res.data?.data || {},
            };
          } catch (err) {
            console.error("Error fetching product data:", err);
            return {
              ...review,
              productDetails: null,
            };
          }
        })
      );
      setEnrichedReviews(updated);
      setLoading(false);
    };

    if (reviews.length > 0) {
      fetchProductDetails();
    } else {
      setLoading(false);
    }
  }, [reviews]);

  return (
    <>
      <CustomerNavBar />
      <div className="min-h-screen bg-gray-50 p-6">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8 mt-12">
          Total Negative Reviews
        </h1>

        {loading ? (
          <div className="flex justify-center items-center min-h-[300px]">
            <Loading />
          </div>
        ) : (
          <div className="space-y-6 max-w-3xl mx-auto">
            {enrichedReviews.length === 0 ? (
              <p className="text-center text-gray-600">No negative reviews found.</p>
            ) : (
              enrichedReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white shadow-lg rounded-xl p-5 flex items-start space-x-4"
                >
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center font-bold text-white">
                      {review.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                  </div>

                  {/* Review Content */}
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="font-semibold text-gray-800">{review.name}</h2>
                        <p className="text-sm text-gray-500">{review.contact_info}</p>
                      </div>
                      <p className="text-sm text-gray-400">
                        {formatDate(review.date_submitted)}
                      </p>
                    </div>
                    <p className="mt-3 text-gray-700">{review.review_text}</p>

                    {/* Product Info */}
                    {review.productDetails && (
                      <div className="mt-4 text-sm text-gray-600 border-t pt-2">
                        <p>
                          <strong>Product Name:</strong>{" "}
                          {(review.productDetails.nick_name || review.productDetails.product_name)?.toUpperCase()}
                        </p>
                        <p><strong>Product Type:</strong> {review.productDetails.type}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default NegativeReviewsMainPage;
