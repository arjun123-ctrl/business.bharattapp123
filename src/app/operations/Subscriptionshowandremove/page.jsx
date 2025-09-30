"use client";

import Navbar from "@/app/components/Navbar";
import axios from "axios";
import { useEffect, useState } from "react";

const USERS_PER_PAGE = 15;

export default function ShowAndRemoveSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [search, setSearch] = useState("");
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchUserDetailsById = async (userId) => {
    try {
      const res = await axios.post(
        "/api/getUserDetailbyId",
        { id: userId },
        { withCredentials: true }
      );
      return res.data.user || {};
    } catch (err) {
      console.error(`Failed to fetch user details for ID ${userId}:`, err);
      return {};
    }
  };

  const fetchSubscriptions = async () => {
    try {
      setIsFetching(true);
      const res = await axios.post(
        "/api/userpaymentsdetail",
        {},
        { withCredentials: true }
      );

      let payments = res.data.payments || [];

      // Fill missing email & business_name using getUserDetailbyId API
      const updatedPayments = await Promise.all(
        payments.map(async (sub) => {
          if (!sub.email || !sub.business_name) {
            const userDetails = await fetchUserDetailsById(sub.user_id);
            return {
              ...sub,
              email: sub.email || userDetails.email || "—",
              business_name: sub.business_name || userDetails.business_name || "—",
            };
          }
          return sub;
        })
      );

      setSubscriptions(updatedPayments);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
    } finally {
      setIsFetching(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const lower = search.toLowerCase();
    const matchSearch =
      sub.user_id?.toString().includes(lower) ||
      sub.email?.toLowerCase().includes(lower) ||
      sub.razorpay_payment_id?.toLowerCase().includes(lower) ||
      sub.razorpay_order_id?.toLowerCase().includes(lower);

    const isOverdue =
      sub.next_due_date && new Date(sub.next_due_date) < new Date();
    const matchStatus =
      statusFilter === "all" || sub.subscription_status === statusFilter;

    return matchSearch && (!showOverdueOnly || isOverdue) && matchStatus;
  });

  const paginated = filteredSubscriptions.slice(
    (currentPage - 1) * USERS_PER_PAGE,
    currentPage * USERS_PER_PAGE
  );

  const formatDateIST = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);
  };

  const openModal = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedUser(null);
    setShowModal(false);
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    try {
      await axios.delete(`/api/remove-user?user_id=${selectedUser.user_id}`, {
        withCredentials: true,
      });
      fetchSubscriptions();
      closeModal();
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  const handleRefresh = async () => {
    try {
      await axios.post("/api/updatesubscriptiondates", {
        withCredentials: true,
      });
      await fetchSubscriptions();
    } catch (err) {
      alert("Refresh failed");
    }
  };

  const totalPages = Math.ceil(filteredSubscriptions.length / USERS_PER_PAGE);

  const activeCount = subscriptions.filter(
    (s) => s.subscription_status === "active"
  ).length;
  const cancelledCount = subscriptions.filter(
    (s) => s.subscription_status === "cancelled"
  ).length;
  const pausedCount = subscriptions.filter(
    (s) => s.subscription_status === "paused"
  ).length;

  return (
    <>
      <Navbar />
      <div
        className={`container mx-auto px-4 py-6 ${showModal ? "blur-sm" : ""}`}
      >
        {/* Summary */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold mb-2">Subscription Summary</h1>
          <div className="flex flex-wrap gap-4">
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              Active: {activeCount}
            </span>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              Paused: {pausedCount}
            </span>
            <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
              Cancelled: {cancelledCount}
            </span>
            <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
              Total: {subscriptions.length}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-3 py-2 rounded w-full sm:w-80"
          />
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={showOverdueOnly}
                onChange={(e) => setShowOverdueOnly(e.target.checked)}
              />
              <span className="text-sm text-gray-700">Overdue only</span>
            </label>
            <button
              onClick={handleRefresh}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              disabled={isFetching}
            >
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300 shadow rounded text-sm">
            <thead className="bg-gray-100">
              <tr>
                {[
                  "User ID",
                  "Email",
                  "Business",
                  "Subscription ID",
                  "Payment ID",
                  "Amount",
                  "Next Due",
                  "Expires",
                  "Created",
                  "Status",
                  "Action",
                ].map((col) => (
                  <th key={col} className="px-4 py-2 border">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((sub, idx) => {
                const statusColor =
                  sub.subscription_status === "active"
                    ? "bg-green-500"
                    : sub.subscription_status === "paused"
                    ? "bg-yellow-500"
                    : "bg-red-600";

                const isOverdue =
                  sub.next_due_date && new Date(sub.next_due_date) < new Date();
                const rowHighlight =
                  (sub.subscription_status === "cancelled" && isOverdue) ||
                  (sub.subscription_status === "paused" && isOverdue);

                return (
                  <tr
                    key={idx}
                    className={`hover:bg-gray-50 ${
                      rowHighlight ? "bg-red-100" : ""
                    }`}
                  >
                    <td className="px-4 py-2 border text-center">
                      {sub.user_id}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {sub.email || "—"}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {sub.business_name || "—"}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {sub.razorpay_order_id}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {sub.razorpay_payment_id}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      ₹{sub.amount}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {formatDateIST(sub.next_due_date)}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {formatDateIST(sub.expiration_date)}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {formatDateIST(sub.created_at)}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <span
                        className={`px-2 py-1 rounded text-white text-xs font-semibold ${statusColor}`}
                      >
                        {sub.subscription_status}
                      </span>
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <button
                        onClick={() => openModal(sub)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-4 gap-4">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-gray-700 pt-2">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg text-center w-96">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">
              Confirm Delete
            </h2>
            <div className="text-sm text-gray-700 text-left space-y-1 mb-4">
              <p>
                <strong>User ID:</strong> {selectedUser.user_id}
              </p>
              <p>
                <strong>Email:</strong> {selectedUser.email}
              </p>
              <p>
                <strong>Business:</strong> {selectedUser.business_name}
              </p>
              <p>
                <strong>Payment ID:</strong> {selectedUser.razorpay_payment_id}
              </p>
              <p>
                <strong>Amount:</strong> ₹{selectedUser.amount}
              </p>
              <p>
                <strong>Expires:</strong>{" "}
                {formatDateIST(selectedUser.expiration_date)}
              </p>
              <p>
                <strong>Status:</strong> {selectedUser.subscription_status}
              </p>
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}