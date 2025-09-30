"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import Joyride from "react-joyride";
import { Eye, EyeOff } from "lucide-react";

const UserLoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [runTour, setRunTour] = useState(false);
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [playVideo, setPlayVideo] = useState(false); //  Added for thumbnail

  const steps = [
    {
      target: "#email-input",
      content: "Enter your email or mobile number here.",
    },
    {
      target: "#password-input",
      content: "Please enter your order ID. It is your password.",
    },
    {
      target: "#remember-checkbox",
      content: "Check this to stay logged in for 30 days.",
    },
    {
      target: "#login-button",
      content: "Click here to log in to your Bharattapp account.",
    },
  ];

  useEffect(() => {
    setMounted(true);
    if (Cookies.get("user_id")) router.push("/my-products");

    const tourSeen = Cookies.get("login_tour_seen");
    if (!tourSeen) {
      setTimeout(() => setRunTour(true), 300);
      Cookies.set("login_tour_seen", "true", { expires: 365 });
    }
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch("/api/user-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (data.success) {
      toast.success("Logged in");
      Cookies.set("user_id", data.user_id, { expires: 30 });
      Cookies.set("user_name", data.user_name, { expires: 30 });
      Cookies.set("user_email", data.user_email, { expires: 30 });
      router.push("/my-products");
    } else {
      toast.error("Incorrect Credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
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
              backgroundColor: "#fff",
              textColor: "#333",
            },
          }}
        />
      )}

      <ToastContainer />
      <div className="w-full max-w-6xl flex flex-col lg:flex-row rounded-3xl overflow-hidden shadow-lg bg-white">
        {/* Left Side - Login */}
        <div className="w-full lg:w-1/2 p-10 flex flex-col justify-center">
          <Image
            src="/Logo.png"
            alt="Bharattapp Logo"
            width={150}
            height={120}
          />
          <h2 className="text-2xl font-bold text-black mb-2 mt-4">
            Welcome to Bharattapp.
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-black font-medium">
                Enter Your Mobile Number.
              </label>
              <input
                id="email-input"
                type="text"
                placeholder="Enter your email or number"
                className="w-full border border-gray-300 rounded-md px-4 py-2 mt-1 text-sm text-black"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="relative">
              <input
                id="password-input"
                type={showPassword ? "text" : "password"}
                className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 placeholder-gray-400"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Your 4 Digit code"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="flex justify-between items-center text-sm">
              <label className="flex items-center gap-2 text-black">
                <input
                  id="remember-checkbox"
                  type="checkbox"
                  className="accent-blue-500 rounded focus:ring-blue-500"
                  checked={remember}
                  onChange={() => setRemember(!remember)}
                  required
                />
                Remember for 30 days
              </label>
            </div>

            <button
              id="login-button"
              type="submit"
              className="w-full bg-blue-500 text-white font-semibold py-2 rounded-md hover:bg-blue-600 transition"
            >
              Login
            </button>
          </form>
        </div>

        {/* Right Side - Info Box */}
        <div className="w-full lg:w-1/2 bg-[#0D2B7F] text-white p-10 relative flex flex-col justify-between rounded-tl-3xl lg:rounded-tl-none lg:rounded-tr-3xl">
          <div>
            <h2 className="text-3xl font-bold mb-2">
              How to Activate Your Standee
            </h2>
            <h2 className="text-3xl font-bold mb-2">Just a One Tap!</h2>
            <p className="text-xl font-light text-blue-200">
              The video below will guide you in activating the standee.
            </p>
          </div>

          {/* Video / Thumbnail Section */}
          <div className="bg-[#1B3EAB]/60 p-4 sm:p-6 mt-10 rounded-xl backdrop-blur-md">
            {!playVideo ? (
              <div
                className="relative cursor-pointer"
                onClick={() => setPlayVideo(true)}
              >
                {/* Thumbnail Image */}
                <img
                  src="/PublicPicks/ChatGPT Image Aug 18, 2025, 03_16_31 PM.png"
                  alt="Video Thumbnail"
                  className="w-full h-auto rounded-xl shadow-lg border border-white/10"
                />
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-black/50 rounded-full p-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="white"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="white"
                      className="w-12 h-12"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5.25 5.25v13.5l13.5-6.75-13.5-6.75z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            ) : (
             <iframe
             
  src="https://drive.google.com/file/d/19mmuYGUwq8qgVktlaZMz78Il4fn5ytR0/preview"
 className="block w-full h-auto rounded-xl shadow-lg border border-white/10"
  allow="autoplay"
></iframe>

            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLoginPage;
