'use client';

import { useQuery } from '@tanstack/react-query';
import Navbar from "@/app/components/Navbar";
import axios from "axios";
import { useEffect, useState } from "react";
import { BallTriangle } from 'react-loader-spinner';

export default function UsersTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 50;

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleOpen = () => {
    // Placeholder
  };

  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    staleTime: 1000 * 60 * 5,
    queryFn: async () => {
      const res = await fetch('/api/users', {
        headers: {
          'x-internal-api': '27e119ab8bfc907740bab4701ad696e30ba8c5780d763d8f5fefd92e5d77a9bb',
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error('Failed to fetch users');
      return data;
    },
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filteredUsers = users?.filter(
    (user) =>
      user.id.toString().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.business_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers?.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = filteredUsers ? Math.ceil(filteredUsers.length / usersPerPage) : 1;

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <>
      <Navbar />
      <div className="flex flex-col min-h-screen text-black bg-gray-50">
        <input
          type="text"
          placeholder="Search by ID, Email, Name, or Business"
          value={searchTerm}
          onChange={handleSearchChange}
          className="border border-gray-300 p-2 mb-4 mx-2 rounded-md"
        />

        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-96 gap-4">
            <BallTriangle
              height={100}
              width={100}
              radius={5}
              color="#4fa94d"
              ariaLabel="ball-triangle-loading"
              wrapperStyle={{}}
              wrapperClass=""
              visible={true}
            />
            <span className="text-gray-600 font-medium">Loading users...</span>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto px-2">
              <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow-md">
                <thead className="bg-[#FF7D1C] text-white">
                  <tr>
                    <th className="border border-gray-300 p-4">User ID</th>
                    <th className="border border-gray-300 p-4">Username</th>
                    <th className="border border-gray-300 p-4">Email</th>
                    <th className="border border-gray-300 p-4">Business Name</th>
                    <th className="border border-gray-300 p-4">Products</th>
                    <th className="border border-gray-300 p-4">Latest Purchased</th>
                    <th className="border border-gray-300 p-4">View</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers?.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-100 transition duration-200">
                      <td className="border border-gray-300 p-4">{user.id}</td>
                      <td className="border border-gray-300 p-4">{user.name}</td>
                      <td className="border border-gray-300 p-4">{user.email}</td>
                      <td className="border border-gray-300 p-4">{user.business_name}</td>
                      <td className="border border-gray-300 p-4">
                        {user.urls.map((url) => (
                          <div key={url.id} className="text-blue-600 hover:underline">
                            {url.type}
                          </div>
                        ))}
                      </td>
                      <td className="border border-gray-300 p-4">
                        {user.urls.length > 0 ? new Date(user.urls[0]?.date_created).toDateString() : "N/A"}
                      </td>
                      <td className="border border-gray-300 p-4">
                        <a href={`dashboard/${user.id}`}>
                          <img className="w-8 h-8" src="/eye.png" alt="View User" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center items-center space-x-4 my-6">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="font-semibold">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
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