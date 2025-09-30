"use client";

import CustomerNavBar from "@/app/components/CustomerNavBar";
import { useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import { toast } from "react-toastify";
import { Eye, EyeOff, CheckCircle } from "lucide-react";

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isMatch =
    newPassword.length > 0 &&
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.warning("Passwords dont match!");
      return;
    }

    try {
      const res = await axios.post("/api/user-api/update-password", {
        id: Cookies.get("user_id"),
        currpswrd: currentPassword,
        newpswrd: newPassword,
      });

      if (res.data.message === "Password changed successfully") {
        toast.success(res.data.message);
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Something went wrong.");
      console.error(err);
    }
  };

  return (
    <>
      <CustomerNavBar />
      <div className="min-h-screen mt-9 flex items-center justify-center bg-gradient-to-br from-gray-100 to-white backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative">

          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-6 h-6"
              >
                <path d="M12 1.75A10.25 10.25 0 1 0 22.25 12 10.26 10.26 0 0 0 12 1.75zM12 20a8 8 0 1 1 8-8 8.01 8.01 0 0 1-8 8z" />
                <path d="M12.75 7h-1.5v5.5l4.75 2.8.75-1.23-4-2.32z" />
              </svg>
            </div>
          </div>

          <h2 className="text-xl font-bold text-center mb-1">Change password</h2>
          <p className="text-sm text-gray-500 text-center mb-6">
            Protect your account with a strong, secure password. Make sure its
            hard to guess and easy for you to remember.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Current Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current password
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring focus:ring-blue-100"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-gray-400"
                  onClick={() => setShowCurrent(!showCurrent)}
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New password
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring focus:ring-blue-100"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-gray-400"
                  onClick={() => setShowNew(!showNew)}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Repeat new password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  className={`w-full px-4 py-2 border rounded-lg text-sm focus:outline-none ${
                    isMatch ? "bg-green-50 border-green-400" : ""
                  }`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                />
                {isMatch && (
                  <CheckCircle
                    size={18}
                    className="absolute right-3 top-2.5 text-green-500"
                  />
                )}
                <button
                  type="button"
                  className="absolute right-8 top-2.5 text-gray-400"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-black text-white py-2 rounded-lg font-medium hover:bg-gray-900"
            >
              Change password
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ChangePassword;