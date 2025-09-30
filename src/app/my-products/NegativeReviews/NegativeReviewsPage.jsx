"use client";

import { faComments, faPlusCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import Link from "next/link";
import { useState } from "react";
import NegativeReviewsMainPage from "./ShowNegativeReview/page";

const NegativeReviewsPage = ({ reviews = [], premiumData }) => {
  const [showReviewsPage, setShowReviewsPage] = useState(false);

  const handleViewReviewsClick = () => {
    setShowReviewsPage(true);
  };

  if (showReviewsPage) {
    return <NegativeReviewsMainPage reviews={reviews} premiumData={premiumData} />;
  }

  return (
    <>
      <CustomerNavBar />
      <div className="mt-9 min-h-screen bg-gray-50 px-4 py-10">
        <div className="max-w-5xl mx-auto">
          {/* Heading */}
          <div className="text-center mb-10">
            <button className="px-4 py-1 text-sm bg-gray-200 rounded-full mb-4">
              Negative Feedback System
            </button>
            <h2 className="text-3xl font-bold mb-2">
              Manage Feedback & Improve Interactions
            </h2>
            <p className="text-gray-600">
              Review insights and activate tools to better understand and address your customers’ experiences.
            </p>
          </div>

          {/* Responsive Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Check Reviews Card */}
            <div className="bg-white p-6 rounded-2xl shadow-md">
              <div className="flex items-start gap-3 mb-4">
                <div className="text-blue-500 text-3xl">
                  <FontAwesomeIcon icon={faComments} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Check Negative Reviews</h3>
                  <p className="text-sm text-gray-600">
                    View feedback from your customers and identify areas of improvement.
                  </p>
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <h4 className="font-medium mb-2 text-blue-700">What You Can Do</h4>
                <ul className="list-disc pl-5 text-blue-700 space-y-1 text-sm">
                  <li>Browse customer feedback easily.</li>
                  <li>Pinpoint recurring pain points.</li>
                  <li>Take action to enhance satisfaction.</li>
                </ul>
              </div>
              <button
                onClick={handleViewReviewsClick}
                className="mt-4 bg-blue-200 text-blue-700 font-semibold py-2 px-6 rounded-full shadow hover:bg-blue-300"
              >
                View Reviews
              </button>
            </div>

            {/* Add New Stendee Card */}
            <div className="bg-white p-6 rounded-2xl shadow-md">
              <div className="flex items-start gap-3 mb-4">
                <div className="text-green-500 text-3xl">
                  <FontAwesomeIcon icon={faPlusCircle} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Add a New Standee</h3>
                  <p className="text-sm text-gray-600">
                    Create and activate your next Standee plan to engage more users.
                  </p>
                </div>
              </div>
              <div className="bg-green-50 p-4 rounded-xl">
                <h4 className="font-medium mb-2 text-green-700">Why Use Standee?</h4>
                <ul className="list-disc pl-5 text-green-700 space-y-1 text-sm">
                  <li>Boost engagement and interaction.</li>
                  <li>Track feedback with ease.</li>
                  <li>Drive growth through actionable insights.</li>
                </ul>
              </div>
              <Link href="/my-products/NegativeReviews/Activate">
                <button className="mt-4 bg-green-200 text-green-700 font-semibold py-2 px-6 rounded-full shadow hover:bg-green-300">
                  Add Standee
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NegativeReviewsPage;
