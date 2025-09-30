"use client";

import SuperAddOperationsModal from "@/app/components/SuperAddOperationsModal";
import SuperEditUserModal from "@/app/components/SuperEditUserModal";
import SuperNavbar from "@/app/components/SuperNavBar";
import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";

export default function MasterUsersTable() {
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editData, setEditData] = useState(null);
  const scrollRef = useRef(null);

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 20;

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const handleClose = () => {
    setOpen(false);
    setAddModalOpen(false);
    window.location.reload();
  };

  const handleDeleteUser = async (id) => {
    const response = await axios.delete(`/api/superapi/get-users-api/${id}`);
    if (response.data.message === "deleted") {
      toast.success("Deleted");
    } else {
      toast.error("Delete failed");
    }
    window.location.reload();
  };

  useEffect(() => {
    const fetchUsers = async () => {
      const res = await fetch("/api/superapi/get-users-api", {
        headers: {
          "x-internal-api":
            "27e119ab8bfc907740bab4701ad696e30ba8c5780d763d8f5fefd92e5d77a9bb",
        },
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(data);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    return (
      user?.id?.toString().includes(searchTerm) ||
      user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user?.business_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user?.type?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage
  );

  return (
    <div className="p-3 bg-white min-h-screen">
      {open && <SuperEditUserModal data={editData} onClose={handleClose} />}
      {addModalOpen && <SuperAddOperationsModal onClose={handleClose} />}
      <SuperNavbar />

      <div className="flex flex-col text-black">
        <div className="flex items-center justify-between p-4 bg-white">
          <h1 className="text-3xl font-bold text-black">Users Details</h1>
          <button
            className="p-2 bg-blue-300 rounded-md"
            onClick={() => setAddModalOpen(true)}
          >
            Add OperationUser
          </button>
        </div>

        <div className="bg-white w-full">
          <input
            type="text"
            placeholder="Search by ID, Username, Business Name or Email"
            value={searchTerm}
            onChange={handleSearchChange}
            className="border border-gray-300 p-4 w-full mx-2 bg-white text-black text-lg"
          />
        </div>

        <div ref={scrollRef} className="overflow-x-auto px-2 bg-white">
          <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow-md mt-5">
            <thead className="bg-[#FF7D1C] text-white">
              <tr>
                <th className="border border-black p-4">User ID</th>
                <th className="border border-black p-4">Username</th>
                <th className="border border-black p-4">Business Name</th>
                <th className="border border-black p-4">Products</th>
                <th className="border border-black p-4">User Type</th>
                <th className="border border-black p-4">Email</th>
                <th className="border border-black p-4">Password</th>
                <th className="border border-black p-4">Latest Purchase</th>
                <th className="border border-black p-4">view/edit/delete</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user) => {
                const typeCounts = user.urls?.reduce((counts, url) => {
                  counts[url.type] = (counts[url.type] || 0) + 1;
                  return counts;
                }, {}) || {};

                return (
                  <tr
                    key={user.id}
                    className={`transition duration-200 ${
                      user.is_deleted == 1 ? "bg-red-600" : ""
                    }`}
                  >
                    <td className="border p-4">{user.id}</td>
                    <td className="border p-4">{user.name}</td>
                    <td className="border p-4">{user.business_name}</td>
                    <td className="border p-4 text-blue-600 hover:underline whitespace-nowrap">
                      {typeCounts["standee1"] && (
                        <div>standee 1 QR - {typeCounts["standee1"]}</div>
                      )}
                      {typeCounts["standee2"] && (
                        <div>standee 2 QR - {typeCounts["standee2"]}</div>
                      )}
                      {typeCounts["standee3"] && (
                        <div>standee 3 QR - {typeCounts["standee3"]}</div>
                      )}
                      {typeCounts["standee4"] && (
                        <div>standee 4 QR - {typeCounts["standee4"]}</div>
                      )}
                      {typeCounts["standee5"] && (
                        <div>standee 5 QR - {typeCounts["standee5"]}</div>
                      )}
                      {typeCounts["vcard"] && (
                        <div>vcard - {typeCounts["vcard"]}</div>
                      )}
                      {typeCounts["vcard2"] && (
                        <div>2 QR vcard - {typeCounts["vcard2"]}</div>
                      )}
                      {typeCounts["business"] && (
                        <div>business card - {typeCounts["business"]}</div>
                      )}
                    </td>
                    <td className="border p-4">{user.type}</td>
                    <td className="border p-4">{user.email}</td>
                    <td className="border p-4">{user.password}</td>
                    <td className="border p-4">
                      {new Date(user.urls?.[0]?.date_created).toDateString()}
                    </td>
                    <td className="p-4 flex gap-2 items-center">
                      <a href={`dashboard/${user.id}`}>
                        <FaEye className="w-7 h-7 text-green-600 cursor-pointer" title="View" />
                      </a>
                      <FaEdit
                        className="w-7 h-7 text-yellow-500 cursor-pointer"
                        title="Edit"
                        onClick={() => {
                          const selectedUser = users.find((u) => u.id === user.id);
                          setEditData(selectedUser);
                          setOpen(true);
                        }}
                      />
                      <FaTrash
                        className="w-7 h-7 text-red-600 cursor-pointer"
                        title="Delete"
                        onClick={() => handleDeleteUser(user.id)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-center items-center mt-6 gap-4">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600 transition disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-lg font-medium text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600 transition disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
