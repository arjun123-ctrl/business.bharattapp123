import { useState, useEffect } from "react";
import axios from "axios";
import Joyride from "react-joyride";
import Cookies from "js-cookie";

export default function NickNameOfProduct({ product, onClose, onNicknameUpdated }) {
  const [nickname, setNickname] = useState(product.nick_name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [runTour, setRunTour] = useState(false);

  useEffect(() => {
    setMounted(true);
    const seen = Cookies.get("nickname_tour_seen");

    if (!seen) {
      setRunTour(true);
      Cookies.set("nickname_tour_seen", "true", { expires: 365 });
    }
  }, []);

  const handleNicknameChange = (e) => {
    setNickname(e.target.value);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await axios.post(`/api/ChangeProductName/${product.id}`, {
        nickname,
      });

      if (res.status === 200) {
        setSuccess(true);
        if (onNicknameUpdated) onNicknameUpdated(nickname);
        setTimeout(() => onClose(), 1000);
        window.location.reload();
      } else {
        setError("Failed to insert nickname");
      }
    } catch (err) {
      console.error("API error:", err);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      target: ".nickname-input",
      content: "Enter a custom nickname for your product here.",
    },
    {
      target: ".nickname-cancel",
      content: "Click here to cancel without saving.",
    },
    {
      target: ".nickname-save",
      content: "Click here to save your new nickname.",
    },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      {mounted && runTour && (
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

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-6 transition-all">
        <h2 className="text-xl font-bold text-gray-800 border-b pb-3">
          Add Nickname for <span className="text-blue-600">{product.product_name}</span>
        </h2>

        <input
          type="text"
          value={nickname}
          onChange={handleNicknameChange}
          placeholder="Enter nickname"
          className="nickname-input w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-black"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">Nickname saved!</p>}

        <div className="flex justify-between gap-3 pt-2">
          <button
            onClick={onClose}
            className="nickname-cancel flex-1 bg-gray-300 text-gray-800 font-medium py-2 rounded-lg hover:bg-gray-400 transition"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="nickname-save flex-1 bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
