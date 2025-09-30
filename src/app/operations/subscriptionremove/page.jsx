'use client';

import { useQuery } from '@tanstack/react-query';
import Navbar from '@/app/components/Navbar';
import { useEffect, useState } from 'react';
import axios from 'axios';

const USERS_PER_PAGE = 15;

export default function SubscriptionRemovePage() {
  const [search, setSearch] = useState('');
  const [showExpiredOnly, setShowExpiredOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Step 1: Fetch main unpaid users list
  const { data: users = [], isLoading, refetch } = useQuery({
    queryKey: ['unpaid-users'],
    queryFn: async () => {
      const res = await axios.post('/api/operationgetplans');
      return res.data?.data?.reverse() || [];
    },
    staleTime: 1000 * 60 * 5,
  });

  // Step 2: Store email/business from API
  const [userDetails, setUserDetails] = useState({});

  useEffect(() => {
    const fetchDetails = async () => {
      const newDetails = {};
      for (const u of users) {
        try {
          const res = await axios.post('/api/getUserDetailbyId', { id: u.user_id });
          if (res.data?.user) {
            newDetails[u.user_id] = {
              email: res.data.user.email,
              business_name: res.data.user.business_name,
            };
          }
        } catch (err) {
          console.error(`❌ Error fetching details for user ${u.user_id}:`, err);
        }
      }
      setUserDetails(newDetails);
    };

    if (users.length > 0) {
      fetchDetails();
    }
  }, [users]);

  // Step 3: Filter + paginate
  const filteredUsers = users.filter((user) => {
    const details = userDetails[user.user_id] || {};
    const lower = search.toLowerCase();

    const matchSearch =
      user.user_id?.toString().includes(lower) ||
      details.email?.toLowerCase().includes(lower) ||
      details.business_name?.toLowerCase().includes(lower);

    const isExpired =
      user.expiration_date && new Date(user.expiration_date) < new Date();

    return matchSearch && (!showExpiredOnly || isExpired);
  });

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * USERS_PER_PAGE,
    currentPage * USERS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, showExpiredOnly]);

  // Step 4: Modal functions
  const openModal = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedUser(null);
    setShowModal(false);
  };

  const handleDelete = async () => {
    try {
      const res = await axios.post('/api/deleteuserpremium', {
        user_id: selectedUser?.user_id,
      });

      if (res.data.success) {
        await refetch();
        closeModal();
      } else {
        alert('Problem deleting user');
      }
    } catch (error) {
      console.error('❌ Error deleting user:', error);
      alert('Internal server error');
    }
  };

  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);

  // Step 5: Render
  return (
    <div className="min-h-screen bg-gray-100 relative">
      <Navbar />

      <div className={`max-w-6xl mx-auto py-10 px-4 ${showModal ? 'blur-sm' : ''}`}>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Unpaid Premium Users</h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search by User ID, Email, or Business Name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border px-3 py-2 rounded w-full sm:w-96"
            />
          </div>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={showExpiredOnly}
              onChange={(e) => setShowExpiredOnly(e.target.checked)}
            />
            <span className="text-sm text-gray-700">Show Expired Only</span>
          </label>
        </div>

        {isLoading ? (
          <p>Loading...</p>
        ) : paginatedUsers.length === 0 ? (
          <p className="text-gray-600">No unpaid premium users found.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border rounded shadow-sm text-sm">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="py-2 px-4 border">User ID</th>
                    <th className="py-2 px-4 border">Email</th>
                    <th className="py-2 px-4 border">Business Name</th>
                    <th className="py-2 px-4 border">Pack Name</th>
                    <th className="py-2 px-4 border">Product List</th>
                    <th className="py-2 px-4 border">Expiration Date</th>
                    <th className="py-2 px-4 border">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => {
                    const details = userDetails[user.user_id] || {};
                    const isExpired =
                      user.expiration_date &&
                      new Date(user.expiration_date) < new Date();

                    return (
                      <tr
                        key={user.user_id}
                        className={`${
                          isExpired ? 'bg-red-100' : 'hover:bg-gray-50'
                        } transition-all`}
                      >
                        <td className="py-2 px-4 border text-center">{user.user_id}</td>
                        <td className="py-2 px-4 border text-center">
                          {details.email || 'Loading...'}
                        </td>
                        <td className="py-2 px-4 border text-center">
                          {details.business_name || 'Loading...'}
                        </td>
                        <td className="py-2 px-4 border text-center">{user.pack_name}</td>
                        <td className="py-2 px-4 border text-center">
                          {user.product_list || '—'}
                        </td>
                        <td className="py-2 px-4 border text-center">
                          {user.expiration_date
                            ? new Date(user.expiration_date).toDateString()
                            : '—'}
                        </td>
                        <td className="py-2 px-4 border text-center">
                          <button
                            onClick={() => openModal(user)}
                            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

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
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg text-center w-96">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Confirm Delete</h2>

            <div className="text-sm text-gray-700 text-left mb-4 space-y-1">
              <p><strong>User ID:</strong> {selectedUser?.user_id}</p>
              <p><strong>Email:</strong> {userDetails[selectedUser?.user_id]?.email || '—'}</p>
              <p><strong>Business:</strong> {userDetails[selectedUser?.user_id]?.business_name || '—'}</p>
              <p><strong>Pack Name:</strong> {selectedUser?.pack_name || '—'}</p>
              <p>
                <strong>Expiration:</strong>{' '}
                {selectedUser?.expiration_date
                  ? new Date(selectedUser.expiration_date).toDateString()
                  : '—'}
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
    </div>
  );
}
