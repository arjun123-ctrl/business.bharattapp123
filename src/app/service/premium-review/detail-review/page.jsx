"use client";
import { useEffect, useState } from "react";
import axios from "axios";

export default function DetailReviewPage(context) {
  const { id, uid } = context.searchParams;
  const [submitted, setSubmit] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [urlRecord, setUrlRecord] = useState(null); // 🆕 stores full response

  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    review: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const fetchUrlDetails = async () => {
      if (!id) return;

      try {
        const res = await axios.post("/api/url-details", { url: id });

        // console.log("Full URL record:", res.data);
        setUrlRecord(res.data.data); // 🆕 store full row
        setRedirectUrl(res.data.data.redirect_url);
      } catch (error) {
        console.error("Failed to fetch URL details:", error);
      }
    };

    fetchUrlDetails();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!urlRecord?.product_id) {
      console.error("❌ product_id not available from URL record.");
      return;
    }

    try {
      const res = await axios.post("/api/negative-review", {
        formData,
        uid,
        product_id: urlRecord.product_id, // ✅ send product_id here
      });

      if (res.data.message === "Review inserted successfully") {
        setSubmit(true);
      } else {
        setSubmit(true);
      }
    } catch (error) {
      console.error("❌ Review submission failed:", error);
    }
  };

  return (
    <section className="flex justify-center py-12 px-4 text-gray-800 bg-gray-50 min-h-screen">
      <div className="flex flex-col lg:flex-row max-w-7xl w-full bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Left Section */}
        <div className="lg:w-1/2 bg-blue-50 p-10 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-blue-700 mb-4">
            We are Sorry to Hear That
          </h2>
          <p className="text-gray-700 text-lg mb-6">
            Your feedback helps us improve. Let us know what went wrong so we
            can fix it.
          </p>
          <ul className="space-y-4 text-gray-600">
            <li> Personalized customer support</li>
            <li> Continuous improvement promise</li>
            <li> Transparent communication</li>
          </ul>
        </div>

        {/* Right Section (Form) */}
        <div className="lg:w-1/2 p-8">
          {!submitted ? (
            <>
              <h3 className="text-xl font-semibold mb-6">
                Submit Your Feedback
              </h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="Phone or Email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <textarea
                  name="review"
                  value={formData.review}
                  onChange={handleChange}
                  placeholder="Your Review or Experience"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                ></textarea>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
                >
                  Submit Feedback
                </button>

                {redirectUrl && (
                  <a
                    className="text-sm text-blue-600 hover:underline block text-center pt-3"
                    href={redirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Leave a public review
                  </a>
                )}
              </form>
            </>
          ) : (
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-green-600 mb-4">
                Thank you for your feedback!
              </h3>
              <p className="text-gray-600">
                We appreciate your input and will review it shortly.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
