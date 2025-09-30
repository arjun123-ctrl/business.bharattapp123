"use client";

import { useEffect } from "react";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useUser } from "../../../context/UserContext";

export default function PremiumPlanPage() {
  const router = useRouter();
  const { user } = useUser();

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const plans = [
    {
      name: "Rise",
      price: "₹399",
      monthly: "/2 month",
      amount: 399,
      duration: 2,
      plan_id: "plan_Qsc0Vy0wh93bzZ",
      features: [
        "3 stendees activated",
        "Email and call support",
        "View Negative reviews",
        "Premium standee customization",
        "Business Card, VCard, and VCard 2QR are not allowed in premium standee customization.",
        "Only standees can be converted into positive-negative versions in premium products.",
        "If a standee does not have the Google Review icon, positive-negative customization will not be activated.",
      ],
      button: "Get Rise",
      gradient: "from-blue-100 to-blue-200",
      buttonColor: "from-blue-300 to-blue-500",
    },
    {
      name: "Spark",
      price: "₹599",
      monthly: "/3 months",
      amount: 599,
      duration: 3,
      plan_id: "plan_Qsc4VPDrSko62t",
      features: [
        "7 standees activated",
        "Call & chat support",
        "View Negative reviews",
        "Premium standee customization",
        "Business Card, VCard, and VCard 2QR are not allowed in premium standee customization.",
        "Only standees can be converted into positive-negative versions in premium products.",
        "If a standee does not have the Google Review icon, positive-negative customization will not be activated.",
      ],
      button: "Get Spark",
      gradient: "from-blue-200 to-blue-400",
      buttonColor: "from-blue-500 to-blue-700",
    },
    {
      name: "Edge",
      price: "₹799",
      monthly: "/6 months",
      amount: 799,
      duration: 6,
      plan_id: "plan_Qsc7hS8Nu1hHZa",
      features: [
        "12 standees",
        "Priority support on working hours",
        "View Negative reviews",
        "Premium standee customization",
        "Business Card, VCard, and VCard 2QR are not allowed in premium standee customization.",
        "Only standees can be converted into positive-negative versions in premium products.",
        "If a standee does not have the Google Review icon, positive-negative customization will not be activated.",
      ],
      button: "Get Edge",
      gradient: "from-yellow-100 to-yellow-300",
      buttonColor: "from-yellow-400 to-yellow-600",
    },
  ];

  const handlePurchase = async (plan) => {
    if (!user?.user_id) {
      toast.error("Please log in to buy a plan");
      return;
    }

    try {
      // Step 1: Create Razorpay subscription
      const res = await axios.post("/api/payment", {
        mode: "subscription",
        plan_id: plan.plan_id,
        user_id: user.user_id,
      });

      const { id: subscription_id } = res.data.data;

      const razorpay = new window.Razorpay({
        key: "rzp_live_7dzqOkd6B5w4W8",
        subscription_id,
        name: "Bharattapp",
        description: `${plan.name} Plan Subscription`,
        handler: async function (response) {
          try {
            // Step 2: Save payment in DB
            await axios.post("/api/payment", {
              mode: "save-subscription",
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_subscription_id: subscription_id,
              razorpay_signature: response.razorpay_signature,
              user_id: user.user_id,
              amount: plan.amount,
              next_due_date: new Date(
                new Date().setMonth(new Date().getMonth() + plan.duration)
              ),
              expiration_date: new Date(
                new Date().setMonth(new Date().getMonth() + plan.duration)
              ),
            });

            // Step 3: Activate the premium plan
            const planRes = await axios.post("/api/PremiumPlanGenerate", {
              user_id: user.user_id,
              pack_name: plan.name.toLowerCase(),
              months: plan.duration,
            });

            if (planRes.status === 200) {
              toast.success("Subscription activated! Redirecting to home...");
              setTimeout(() => {
                router.push("/my-products/Home");
              }, 3000);
            } else {
              toast.error("Payment done, but plan activation failed.");
            }
          } catch (err) {
            toast.error("Error during subscription save/activation.");
            console.error(err);
          }
        },
        prefill: {
          name: user?.fullName || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#9155FD",
        },
      });

      razorpay.open();
    } catch (err) {
      console.error("Subscription Init Error:", err);
      toast.error("Could not start subscription.");
    }
  };

  return (
    <>
      <CustomerNavBar />
      <div className="bg-[#f8fafc] min-h-screen flex flex-col justify-between m-12">
        <div className="text-center mt-12">
          <h2 className="text-5xl font-extrabold text-black mb-3 tracking-tight">
            Choose Your Plan
          </h2>
          <p className="text-lg text-gray-600">
            Unlock the Features That Matter to You
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 justify-center items-center max-w-7xl mx-auto mt-16 mb-24 px-4">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`w-full max-w-sm bg-gradient-to-b ${plan.gradient} rounded-3xl shadow-2xl p-8 transition-all duration-300 transform hover:scale-105 hover:shadow-purple-300`}
            >
              <div>
                <h3 className="text-3xl font-extrabold text-center text-black mb-4">
                  {plan.name}
                </h3>
                <div className="text-center mb-6">
                  <span className="text-4xl font-bold text-black">
                    {plan.price}
                  </span>
                  <span className="text-lg text-gray-500">{plan.monthly}</span>
                </div>
                <ul className="space-y-3 text-md text-gray-700">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-purple-600 font-bold mr-2">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                className={`mt-8 w-full py-3 bg-gradient-to-r ${plan.buttonColor} text-white text-lg rounded-xl font-semibold hover:opacity-90 transition-opacity duration-200`}
                onClick={() => handlePurchase(plan)}
              >
                {plan.button}
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
