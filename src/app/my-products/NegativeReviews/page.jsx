import NegativeReviewsPage from "./NegativeReviewsPage";
import NegativeReviewsMainPage from "./ShowNegativeReview/page";
import { headers } from "next/headers";
import axios from "axios";
import NotPremiumPage from "@/app/components/NotPremium";

export const revalidate = 10;

export default async function NegativeReview() {
  const headersList = headers();
  const user_id = headersList.get("bharattapp_id");

  // Step 1: Agar user_id hi nahi mila to NotPremiumPage return
  if (!user_id) {
    return <NotPremiumPage />;
  }

  try {
    // Step 2: Check if user is premium
    const premiumRes = await axios.post("http://localhost:3000/api/FecthPremiumUser", {
      user_id,
    });

    const premiumData = premiumRes.data?.data;

    if (!premiumData) {
      return <NotPremiumPage />;
    }

    // Step 3: Fetch user negative reviews
    const reviewRes = await axios.post("http://localhost:3000/api/user-api/get-negative-reviews", {
      id: user_id,
    });

    const reviews = reviewRes.data?.reviews || [];

    //  Pass both premiumData and reviews to the component
    return <NegativeReviewsPage reviews={reviews} premiumData={premiumData} />;
    

  } catch (error) {
    console.error("Error:", error.message);
    return <NotPremiumPage />;
  }
}