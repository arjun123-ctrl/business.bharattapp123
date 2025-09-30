"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function ReviewPage(context) {
  const { id, uid } = context.searchParams;
  const [hoveredStar, setHoveredStar] = useState(0);

  const router = useRouter();

  const handleRatingSubmit = async (rating) => {
    if (rating <= 3) {
      router.push(`/service/premium-review/detail-review?id=${id}&uid=${uid}`);
    } else {
      const res = await axios.get(`/api/redirection/${id}`);
      window.location.href = res?.data || "/";
    }
  };

  return (
    <div className="flex flex-wrap min-h-screen text-slate-800 font-sans">
      {/* Left Section (Image + Promo Text) */}
      <div className="relative hidden h-screen flex-col justify-center bg-slate-800 text-center text-white lg:flex lg:w-1/2 px-10">
        <img
          className="mx-auto w-[80%] rounded-lg object-cover "
          src="/PublicPicks/publickreview.png"
          alt="Review Visual"
        />
        <div className="mt-2">
          <h2 className="text-4xl font-bold leading-tight">
            Your Voice Matters!
          </h2>
          <p className="mt-4 text-lg font-medium">
            Share your experience with us and help improve our services.
          </p>
        </div>
      </div>

      {/* Right Section (Stars + Branding) */}
      <div className="flex w-full flex-col lg:w-1/2 justify-center items-center px-6 sm:px-10 py-10 bg-white">
        <div className="text-center w-full max-w-md">
          <h1 className="text-3xl font-bold mb-2">How was your experience?</h1>
          <p className="text-gray-600 mb-6">
            Tap the stars below to rate us. Your feedback is valuable.
          </p>

          {/* Star Rating */}
          <div className="flex justify-center space-x-3 text-5xl mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`transition ${
                  star <= hoveredStar ? "text-yellow-400" : "text-gray-300"
                }`}
                onClick={() => handleRatingSubmit(star)}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
              >
                ★
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            Your feedback matters. Honest ratings help us grow, and great
            ratings help others find us!
          </p>
        </div>
      </div>
    </div>
  );
}
