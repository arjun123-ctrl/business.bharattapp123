import { useState } from "react";

const Popup = ({ isVisible, onClose }) => {
  if (!isVisible) return null; // If not visible, don't render anything

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg relative w-96">
        <button
          className="absolute top-3 right-3 text-2xl font-bold text-gray-700 hover:text-red-500"
          onClick={onClose}
        >
          &times;
        </button>
        <h2 className="text-red-400 animate-pulse text-xl font-semibold mb-4">Information</h2>
        <p className="text-gray-600">This is the editing page. Save and click See Live to view the actual design, which has a different appearance.</p>
      </div>
    </div>
  );
};

export default Popup;
