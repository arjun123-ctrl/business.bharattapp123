import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

export default function Modal({ url, id, onClose, app, uuid }) {
  const defaultApps = ["Google", "Instagram", "YouTube", "Facebook", "Twitter", "₹ Rupees", "Website"];
  const [newUrl, setNewUrl] = useState(url);
  const [appName, setAppName] = useState(app);
  const [customAppName, setCustomAppName] = useState("");
  const operationCookie = Cookies.get("operation_email");
  const operation_email = operationCookie ? operationCookie : "";

  useEffect(() => {
    // if the provided app isn’t in the defaults, move it to "Other"
    if (app && !defaultApps.includes(app)) {
      setAppName("Other");
      setCustomAppName(app);
    }
  }, [app]);

  const handleUpdate = async () => {
    try {
      const finalAppName = appName === "Other" ? customAppName : appName;

      const response = await axios.post("/api/update-url", {
        id,
        redirect_url: newUrl,
        app_name: finalAppName,
        operation_email,
        uuid,
      });

      if (response.data.message === "url updated successfully") {
        toast.success("URL updated successfully");
        onClose();
      } else {
        toast.error("Failed to update URL");
      }
    } catch (error) {
      console.error("Error updating URL:", error);
      toast.error("Error updating URL");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fadeIn">
        <h3 className="text-2xl font-bold mb-6 text-gray-900 text-center">
          Update Redirect URL
        </h3>

        {/* URL Input */}
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Redirect URL
        </label>
        <input
          className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
          type="text"
          defaultValue={newUrl}
          placeholder="Enter redirect URL"
          onChange={(e) => setNewUrl(e.target.value)}
        />

        {/* Dropdown for App Name */}
        <label className="block mb-2 text-sm font-medium text-gray-700">
          App Name
        </label>
        <select
          className="w-full border border-gray-300 rounded-lg p-3 mb-5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition cursor-pointer hover:border-blue-500"
          value={appName}
          onChange={(e) => setAppName(e.target.value)}
        >
          {defaultApps.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
          <option value="Other">Other</option>
        </select>


        {appName === "Other" && (
          <input
            className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
            type="text"
            placeholder="Enter custom app name"
            value={customAppName}
            onChange={(e) => setCustomAppName(e.target.value)}
          />
        )}

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            className="flex-1 bg-green-500 text-white py-2.5 rounded-lg font-medium shadow-md hover:bg-green-600 focus:ring-2 focus:ring-green-300 transition"
            onClick={handleUpdate}
          >
             Update
          </button>
          <button
            className="flex-1 bg-red-500 text-white py-2.5 rounded-lg font-medium shadow-md hover:bg-red-600 focus:ring-2 focus:ring-red-300 transition"
            onClick={onClose}
          >
             Close
          </button>
        </div>
      </div>
    </div>
  );
}
