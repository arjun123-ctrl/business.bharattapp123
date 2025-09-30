"use client";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import Link from "next/link";
const NotPremiumPage = () => {
  return (
    <>
      <CustomerNavBar />
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-6 mt-6">
        
        <img
          src="https://i.gifer.com/74pZ.gif" // Replace with your preferred GIF
          alt="Not Premium"
          className="w-64 h-64 mb-6 rounded-lg shadow-lg"
        />


        <h1 className="text-3xl font-bold text-gray-800 mb-4 text-center">
          This Feature is for Premium Users
        </h1>
        <p className="text-lg text-gray-600 text-center max-w-lg">
          It seems like you’re trying to access a feature that’s only available
          to our premium users. Upgrade your plan now to unlock exclusive
          benefits!
        </p>
        <Link href="/my-products/PremiumPlanPage">
        <button
          className="mt-6 px-6 py-3 bg-blue-600 text-white text-lg font-medium rounded-lg shadow-md hover:bg-blue-700 transition-all"
        >
          Upgrade to Premium
        </button>
        </Link>
      </div>
    </>
  );
};

export default NotPremiumPage;