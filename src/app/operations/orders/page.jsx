"use client";
import Navbar from "@/app/components/Navbar";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import debounce from "lodash.debounce"; // Import lodash debounce function
import { toast } from "react-toastify";
import AmountEdit from "@/app/components/AmountEdit";
import * as ExcelJS from "exceljs";
import BasePage from "@/app/components/Designing/BasePage";
import { useQuery } from "@tanstack/react-query";

export default function OrdersTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editAmountData, setEditAmountData] = useState(null);
  const [pendingFilter, setPendingFilter] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10; // Number of orders to show per page
  
  const scrollRef = useRef(null);
  const tableRef = useRef(null);

  const downloadExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sheet 1");

    const table = tableRef.current;
    const rows = table.querySelectorAll("tr");
    const rowsArray = Array.from(rows);
    const headerCells = rowsArray[0].querySelectorAll("th");
    const headers = Array.from(headerCells).map((cell) => cell.innerText);
    const columnsToInclude = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const filteredHeaders = columnsToInclude.map((i) => headers[i]);

    worksheet.addRow(filteredHeaders);

    rowsArray.slice(1).forEach((row) => {
      const cells = row.querySelectorAll("td");
      const rowData = columnsToInclude.map((i) => cells[i].innerText);
      worksheet.addRow(rowData);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "table_data_filtered.xlsx";
    link.click();
  };

  const scrollLeft = () => {
    scrollRef.current.scrollBy({
      left: -200, 
      behavior: "smooth", 
    });
  };

  const scrollRight = () => {
    scrollRef.current.scrollBy({
      left: 200, 
      behavior: "smooth", 
    });
  };

  const handleDownload = async (formData) => {
    const response = await fetch("/api/generate-doc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      const htmlContent = await response.text();
      const printWindow = window.open("", "_blank");
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.print();
    } else {
      console.error("Failed to generate HTML document");
    }
  };

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['orders'],
    staleTime: 1000 * 60 * 5,
    queryFn: async () => {
      const res = await axios.get('/api/get-orders');
      if (res.status !== 200) {
        throw new Error('Failed to fetch orders');
      }
      return res.data;
    },
  });

  // useEffect(() => {
  //   fetchOrders();
  // }, []);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleStartDateChange = (e) => setStartDate(e.target.value);
  const handleEndDateChange = (e) => setEndDate(e.target.value);

  const filteredOrders = orders?.filter(
      (order) =>
        order.id.toString().includes(searchTerm) ||
        order.users.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.users.business_name
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        order.order_source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.users.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.operation_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.order_status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.urls.some((product) =>
          product.product_name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    )
    .filter(
      (order) =>
        (!startDate ||
          new Date(order.order_date).setHours(0, 0, 0, 0) >=
            new Date(startDate).setHours(0, 0, 0, 0)) &&
        (!endDate ||
          new Date(order.order_date).setHours(23, 59, 59, 999) <=
            new Date(endDate).setHours(23, 59, 59, 999))
    )
    .filter((order) => !pendingFilter || order.pending_amount > 0)

  // Pagination logic
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders?.slice(indexOfFirstOrder, indexOfLastOrder);

  const handleSaveChanges = async (
    orderId,
    order_status,
    tracking_id,
    delivery_address
  ) => {
    try {
      const res = await axios.post(`/api/get-orders/${orderId}`, {
        tracking_id,
        order_status,
        delivery_address,
      });
      if (res.status === 200) {
        toast.success("updated");
        fetchOrders();
      }
    } catch (error) {
      console.error("Error saving changes:", error);
    }
  };

  const handleAmountChange = (index) => {
    setEditAmountData(currentOrders[index]);
  };
  const handleAmountClose = () => {
    setEditAmountData(null);
  };

  // Pagination controls
  const totalPages = Math.ceil(filteredOrders?.length / ordersPerPage);

  return (
    <>
      <Navbar />
      {editAmountData && (
        <AmountEdit data={editAmountData} onClose={handleAmountClose} />
      )}
      <div className="flex flex-col min-h-screen text-black bg-gray-50">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-3xl font-bold text-gray-800">Orders Details</h1>
        </div>

        <div className="flex items-center gap-4 mb-4 px-4">
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={handleSearchChange}
            className="border border-gray-300 p-2"
          />
          <input
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            className="border border-gray-300 p-2"
          />
          <input
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
            className="border border-gray-300 p-2"
          />
          <button
            className="border-2 p-2 bg-white text-black"
            onClick={() => setPendingFilter(!pendingFilter)}
          >
            {pendingFilter ? "Remove Pending Filter" : "Pending Amount Filter"}
          </button>
          <button
            className="border-2 p-2 bg-white text-black"
            onClick={downloadExcel}
          >
            Download Excel
          </button>
        </div>

        <div ref={scrollRef} className="overflow-x-auto px-2">
          <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow-md">
            <thead className="bg-[#FF7D1C] text-white">
              <tr>
                <th className="border border-gray-300 p-4">Serial No</th>
                <th className="border border-gray-300 p-4">Order ID</th>
                <th className="border border-gray-300 p-4">User Name</th>
                <th className="border border-gray-300 p-4">Business Name</th>
                <th className="border border-gray-300 p-4">Order Date</th>
                <th className="border border-gray-300 p-4">Payment Summary</th>
                <th className="border border-gray-300 p-4">Order Status</th>
                <th className="border border-gray-300 p-4">Email/Mobile</th>
                <th className="border border-gray-300 p-4">Delivery Address</th>
                <th className="border border-gray-300 p-4">Tracking ID</th>
                <th className="border border-gray-300 p-4">Order Source</th>
                <th className="border border-gray-300 p-4">Products</th>
                <th className="border border-gray-300 p-4">View</th>
                <th className="border border-gray-300 p-4">Lead by</th>
              </tr>
            </thead>
            <tbody>
              {currentOrders?.map((order, index) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-100 transition duration-200"
                >
                  <td className="border border-gray-300 p-4">
                    {currentOrders.length - index}
                  </td>
                  <td className="border border-gray-300 p-4">{order.id}</td>
                  <td className="border border-gray-300 p-4">
                    {order.users.name}
                  </td>
                  <td className="border border-gray-300 p-4">
                    {order.users.business_name}
                  </td>
                  <td className="border border-gray-300 p-4">
                    {new Date(order.order_date).toDateString()}
                  </td>
                  <td className="border border-gray-300 p-4 w-full whitespace-nowrap ">
                    <div className="">Total: {order.total_amount}/Rs</div>
                    <div className="">Paid: {order.paid_amount}/Rs</div>
                    <div className="">Pending: {order.pending_amount}/Rs</div>
                    <button
                      className="bg-green-400 w-full px-2 py-1 rounded-md"
                      onClick={() => {
                        handleAmountChange(index);
                      }}
                    >
                      Edit
                    </button>
                  </td>
                  <td className="border border-gray-300 p-4">
                    <select
                      value={order.order_status}
                      onChange={(e) =>
                        handleSaveChanges(
                          order.id,
                          e.target.value,
                          order.tracking_id,
                          order.delivery_address
                        )
                      }
                      className="border border-gray-300 p-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="ready_for_design">Ready for Design</option>
                      <option value="designing_in_progress">
                        Designing in Progress
                      </option>
                      <option value="partially_designed">
                        Partially Designed
                      </option>
                      <option value="design_completed">Design Completed</option>
                      <option value="printing_in_progress">
                        Printing in Progress
                      </option>
                      <option value="on_the_floor">On the Floor</option>
                      <option value="pending_payment">Pending Payment</option>
                      <option value="ready_for_dispatch">
                        Ready for Dispatch
                      </option>
                      <option value="shipped">Shipped</option>
                      <option value="transit">In Transit</option>
                      <option value="delivered">Delivered</option>
                      <option value="rto">Return to Origin (RTO)</option>
                    </select>
                  </td>
                  <td className="border border-gray-300">
                    {order.users.email}
                  </td>
                  <td className="border border-gray-300">
                    <textarea
                      type="text"
                      defaultValue={order.delivery_address}
                      onBlur={(e) =>
                        handleSaveChanges(
                          order.id,
                          order.order_status,
                          order.tracking_id,
                          e.target.value
                        )
                      }
                      className="border-2 border-black w-fit"
                    />
                    <button
                      className="bg-green-300 border-2 px-4 py-2 border-black rounded-sm w-full"
                      onClick={() =>
                        handleDownload({
                          id: order.id,
                          name: order.users.name,
                          mobile: order.users.email,
                          address: order.delivery_address,
                        })
                      }
                    >
                      Shipping Invoice
                    </button>
                  </td>
                  <td className="border border-gray-300 p-4">
                    <input
                      type="text"
                      defaultValue={order.tracking_id}
                      onBlur={(e) =>
                        handleSaveChanges(
                          order.id,
                          order.order_status,
                          e.target.value,
                          order.delivery_address
                        )
                      }
                      className="border border-gray-300"
                    />
                  </td>
                  <td className="border border-gray-300 p-4">
                    {order.order_source}
                  </td>

                  <td className="border border-gray-300 p-4">
                    {order.urls.map((product) => (
                      <div
                        key={product.id}
                        className="text-blue-600 hover:underline flex gap-3 justify-between"
                      >
                        <div>{product.type} </div>
                        <div>x{product.quantity}</div>
                      </div>
                    ))}
                  </td>
                  <td className="border border-gray-300 p-4">
                    <a href={`/operations/dashboard/${order.user_id}`}>
                      <img
                        className="w-8 h-8"
                        src="/eye.png"
                        alt="View Order"
                      />
                    </a>
                  </td>
                  <td className="border border-gray-300 p-4">
                    {order.operation_name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        
     
        <div className="flex justify-center gap-4 my-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="bg-blue-500 text-white px-4 py-2 rounded-md disabled:bg-gray-300"
          >
            Previous
          </button>
          <span className="text-lg">
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="bg-blue-500 text-white px-4 py-2 rounded-md disabled:bg-gray-300"
          >
            Next
          </button>
        </div>
        <div className="fixed bottom-16  w-full gap-4 flex justify-center">
          <button
            onClick={scrollLeft}
            className="z-10 bg-blue-500 text-white p-2 rounded-l hover:bg-blue-700 transition duration-200"
          >
            &#8592;
          </button>
          <button
            onClick={scrollRight}
            className="z-10 bg-blue-500 text-white p-2 rounded-l hover:bg-blue-700 transition duration-200"
          >
            &#8594;
          </button>
        </div>
      </div>
      <table ref={tableRef} className="hidden">
            <thead className="bg-[#FF7D1C] text-white">
              <tr>
                
                <th className="border border-gray-300 p-4">Order ID</th>
                <th className="border border-gray-300 p-4">User Name</th>
                <th className="border border-gray-300 p-4">Business Name</th>
                <th className="border border-gray-300 p-4">Order Date</th>
                <th className="border border-gray-300 p-4">Order Source</th>
                <th className="border border-gray-300 p-4">Order Status</th>
                <th className="border border-gray-300 p-4">Email/Mobile</th>
                <th className="border border-gray-300 p-4">Total Amount
                </th>
                <th className="border border-gray-300 p-4">Paid Amount
                </th>
                <th className="border border-gray-300 p-4">Pending Amount
                </th>
                <th className="border border-gray-300 p-4">Products</th>
                <th className="border border-gray-300 p-4">Lead</th>

        
              </tr>
            </thead>
            <tbody>
              {filteredOrders?.map((order, index) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-100 transition duration-200"
                >
                  
                  <td className="border border-gray-300 p-4">{order.id}</td>
                  <td className="border border-gray-300 p-4">
                    {order.users.name}
                  </td>
                  <td className="border border-gray-300 p-4">
                    {order.users.business_name}
                  </td>
                  <td className="border border-gray-300 p-4">
                    {new Date(order.order_date).toDateString()}
                  </td>
                  <td className="border border-gray-300 p-4">
                    {order.order_source}
                  </td>
                  <td className="border border-gray-300 p-4">
                  {order.order_status}
                  </td>
                  <td className="border border-gray-300">
                    {order.users.email}
                  </td>
                  <td className="border border-gray-300">
                    {order.total_amount}
                  </td>
                  <td className="border border-gray-300">
                    {order.paid_amount}
                  </td>
                  <td className="border border-gray-300">
                    {order.pending_amount}
                  </td>
                 
                  
                  
                  <td className="border border-gray-300 p-4">
                    {order.urls.map((product) => (
                      <div
                        key={product.id}
                        className="text-blue-600 hover:underline flex gap-3 justify-between"
                      >
                        <div>{product.type} </div>
                        <div>:- x{product.quantity} </div>
                        
                      </div>
                    ))}
                  </td>
                  <td className="border border-gray-300">
                    {order.operation_name}
                  </td>
                  
                </tr>
              ))}
            </tbody>
          </table>
    </>
  );
}
