import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Joyride from "react-joyride";
import Cookies from "js-cookie";

export default function UserRedirectModal({ urls, onClose }) {
  const [urlData, setUrlData] = useState(urls);
  const [mounted, setMounted] = useState(false);
  const [runTour, setRunTour] = useState(false);

  useEffect(() => {
    setMounted(true);
    const seenTour = Cookies.get("url_modal_tour_seen");

    if (!seenTour) {
      setRunTour(true);
      Cookies.set("url_modal_tour_seen", "true", { expires: 365 });
    }
  }, []);

  const steps = [
    {
      target: ".url-app-label",
      content: "Here is the app name for the QR you're editing.",
    },
    {
      target: ".url-input-field",
      content: "Enter the new redirect URL here.",
    },
    {
      target: ".url-update-btn",
      content: "Click to update all changed URLs.",
    },
    {
      target: ".url-close-btn",
      content: "Click here to cancel and close this popup.",
    },
  ];

  const handleUpdate = (id, value) => {
    const temp = [...urlData];
    temp[id].redirect_url = value;
    setUrlData(temp);
  };

  const handleSubmit = async () => {
    try {
      const response = await axios.post("/api/user-api/update-urls", { urlData });

      if (response.status === 200) {
        toast.success("updated successfully!");
        onClose();
      } else {
        toast.error("❌ Failed to change URL");
      }
    } catch (error) {
      console.error("Error updating URL:", error);
      toast.error("❌ Error updating URL");
    }
  };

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
              backgroundColor: "#fff",
              textColor: "#333",
            },
          }}
        />
      )}

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-6 transition-all">
        <h3 className="text-2xl font-bold text-gray-800 text-center border-b pb-3">
          🔗 Change QR Redirect URLs
        </h3>

        <div className="hidden sm:flex bg-gray-100 text-gray-600 px-3 py-2 rounded-md text-sm font-medium">
          <div className="w-1/2">App Name</div>
          <div className="w-1/2">Redirect URL</div>
        </div>

        <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
          {urlData.map((url, index) => (
            <div key={index} className="sm:flex items-center gap-2 border-b pb-3">
              <label className="url-app-label w-full sm:w-1/2 text-sm font-semibold text-gray-700">
                {url.app_name?.toUpperCase()}
              </label>
              <input
                className="url-input-field w-full sm:w-1/2 mt-2 sm:mt-0 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                type="text"
                defaultValue={url.redirect_url}
                placeholder="Enter redirect URL"
                onChange={(e) => handleUpdate(index, e.target.value)}
              />
            </div>
          ))}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            className="url-update-btn flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-2 rounded-lg shadow hover:brightness-105 transition"
            onClick={handleSubmit}
          >
            Update URL
          </button>
          <button
            className="url-close-btn flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold py-2 rounded-lg shadow hover:brightness-110 transition"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
