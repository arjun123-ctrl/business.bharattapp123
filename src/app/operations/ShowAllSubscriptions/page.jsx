"use client";

import { useEffect, useState } from "react";
import Navbar from "@/app/components/Navbar";

export default function ShowAllSubsriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [summary, setSummary] = useState({
    totalSubscriptions: 0,
    activePlans: 0,
    cancelledPlans: 0,
    createdPlans: 0,
  });

  const itemsPerPage = 25;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/subscription-users-details");
        const data = await res.json();

        // data will now include both: summary counts and full list
        setSubscriptions(data.subscriptions || []); // subscriptions array
        setSummary({
          totalSubscriptions: data.totalSubscriptions,
          activePlans: data.activePlans,
          cancelledPlans: data.cancelledPlans,
          createdPlans: data.createdPlans,
        });

        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch subscriptions", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const openInNewTab = (url) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const currentDate = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const filteredSubscriptions =
    statusFilter === "all"
      ? subscriptions
      : subscriptions.filter(
          (sub) => sub.status?.toLowerCase() === statusFilter
        );

  const totalPages = Math.ceil(filteredSubscriptions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredSubscriptions.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <>
      <Navbar />
      <div className="p-6 text-black bg-white min-h-screen">
        <div className="text-center mb-6">
          <p className="text-sm text-gray-500">{currentDate}</p>
          <h1 className="text-2xl font-bold mt-1">
            Subscription Overview Dashboard
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Get real-time insights into your users subscription plans — view
            statuses, payment methods, durations, and more to stay informed and
            make data-driven decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Subscriptions", value: summary.totalSubscriptions },
            { label: "Active Plans", value: summary.activePlans },
            { label: "Cancelled Plans", value: summary.cancelledPlans },
            { label: "Created Plans", value: summary.createdPlans },
          ].map((item, index) => (
            <div
              key={index}
              className="bg-white border border-gray-200 p-6 rounded-xl text-center shadow-md transition-transform transform hover:-translate-y-1 hover:scale-105 duration-300"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <h2 className="text-3xl font-bold mt-2">{item.value}</h2>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {["all", "active", "created", "cancelled"].map((key) => (
            <button
              key={key}
              onClick={() => {
                setLoading(true);
                setStatusFilter(key);
                setTimeout(() => setLoading(false), 300); // mimic loading time
              }}
              className={`px-4 py-2 rounded-md border text-sm font-medium ${
                statusFilter === key
                  ? "bg-black text-white"
                  : "bg-white text-black"
              }`}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>

        <h1 className="text-xl font-bold mb-4">All Subscriptions</h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-black border-t-transparent" />
          </div>
        ) : (
          <>
            <table className="w-full border-collapse border text-sm text-black">
              <thead>
                <tr className="bg-gray-100 text-gray-600">
                  <th className="border p-2">Subscription ID</th>
                  <th className="border p-2">Plan ID</th>
                  <th className="border p-2">Status</th>
                  <th className="border p-2">Payment Method</th>
                  <th className="border p-2">Start At</th>
                  <th className="border p-2">End At</th>
                  <th className="border p-2">Payment Link</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((sub) => (
                  <tr key={sub.id} className="bg-white hover:bg-gray-50">
                    <td className="border p-2">{sub.id}</td>
                    <td className="border p-2">{sub.plan_id}</td>
                    <td className="border p-2">{sub.status}</td>
                    <td className="border p-2">{sub.payment_method || "—"}</td>
                    <td className="border p-2">
                      {sub.start_at ? formatDate(sub.start_at) : "—"}
                    </td>
                    <td className="border p-2">
                      {sub.end_at ? formatDate(sub.end_at) : "—"}
                    </td>
                    <td className="border p-2">
                      <button
                        onClick={() => openInNewTab(sub.short_url)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-md border text-sm font-medium bg-white text-black disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-md border text-sm font-medium bg-white text-black disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
