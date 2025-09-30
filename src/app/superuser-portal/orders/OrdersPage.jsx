"use client";
import Navbar from '@/app/components/Navbar';
import { useEffect, useState,useRef } from 'react';
import axios from 'axios';
import debounce from 'lodash.debounce'; // Import lodash debounce function
import { toast } from 'react-toastify';
import SuperNavbar from '@/app/components/SuperNavBar';
import { FaTrash } from 'react-icons/fa';
import AmountEdit from '@/app/components/AmountEdit';

export default function OrdersPage({orders}) {
//   const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editAmountData,setEditAmountData] = useState(null)
  const [pendingFilter,setPendingFilter] = useState(false)

  const handleAmountChange = (index)=>{
    setEditAmountData(filteredOrders[index])
  }
  const handleAmountClose = ()=>{
    setEditAmountData(null)
  }
  const scrollRef = useRef(null);

    const scrollLeft = () => {
        scrollRef.current.scrollBy({
            left: -200, // Scroll left by 200 pixels
            behavior: 'smooth', // Smooth scrolling
        });
    };

    const scrollRight = () => {
        scrollRef.current.scrollBy({
            left: 200, // Scroll right by 200 pixels
            behavior: 'smooth', // Smooth scrolling
        });
    };

  const handleDeleteUser=async(id)=>{
    // console.log(id)
    const response = await axios.delete(`/api/superapi/delete-order/${id}`)
    if(response.data.message=="deleted"){
      toast.success("deleted")
    }else{
      toast.error("delete failed")
    }
    window.location.reload()
  }

  // Handle input change for search
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  // Handle start and end date changes
  const handleStartDateChange = (e) => setStartDate(e.target.value);
  const handleEndDateChange = (e) => setEndDate(e.target.value);

  // Filter orders by search term and date range
  const filteredOrders = orders.filter(order =>
    order.id.toString().includes(searchTerm) ||
    order.users.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.users.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.order_source.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.operation_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.order_status.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.urls.some(product => product.product_name.toLowerCase().includes(searchTerm.toLowerCase()))
  ).filter(order =>
    (!startDate || new Date(order.order_date).setHours(0, 0, 0, 0) >= new Date(startDate).setHours(0, 0, 0, 0)) &&
    (!endDate || new Date(order.order_date).setHours(23, 59, 59, 999) <= new Date(endDate).setHours(23, 59, 59, 999))
  ).filter((order) => (!pendingFilter || order.pending_amount > 0));
  

  const handleSaveChanges = async(orderId,order_status,tracking_id)=>{
    try {
        const res = await axios.put(`/api/get-orders/${orderId}`, {tracking_id,order_status});
        if (res.status === 200) {
          // Update local orders state with updated data
          toast.success("updated")
          window.location.reload()
        }
      } catch (error) {
        console.error('Error saving changes:', error);
      }
  }
 
  

 
  return (
    <>
    <SuperNavbar/>
    {editAmountData && <AmountEdit onClose={handleAmountClose} data={editAmountData}/>}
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
          <button className="border-2 p-2 bg-white text-black" onClick={()=>setPendingFilter(!pendingFilter)}>{pendingFilter?"Remove Pending Filter":"Pending Amount Filter"}</button>

        </div>

        <div ref={scrollRef} className="overflow-x-auto px-2 ">
          <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow-md">
            <thead className="bg-[#FF7D1C] text-white">
              <tr>
              <th className="border border-gray-300 p-4">Serial No</th>
                <th className="border border-gray-300 p-4">Order ID</th>
                <th className="border border-gray-300 p-4">User Name</th>
                <th className="border border-gray-300 p-4">Business Name</th>
                <th className="border border-gray-300 p-4">Order Date</th>
                <th className="border border-gray-300 p-4">Order Source</th>
                <th className="border border-gray-300 p-4">Order Status</th>
                <th className="border border-gray-300 p-4">Email/Mobile</th>
                <th className="border border-gray-300 p-4">Tracking ID</th>
                <th className="border border-gray-300 p-4">Payment Summary</th>
                <th className="border border-gray-300 p-4">Products</th>
                <th className="border border-gray-300 p-4">View/Delete</th>
                <th className="border border-gray-300 p-4">Lead by</th>

              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order,index) => (
                <tr key={order.id} className={`${order.is_deleted==1?"bg-red-600":""}`}>
                  <td className="border border-gray-300 p-4">{filteredOrders.length - index}</td>
                  <td className="border border-gray-300 p-4">{order.id}</td>
                  <td className="border border-gray-300 p-4">{order.users.name}</td>
                  <td className="border border-gray-300 p-4">{order.users.business_name}</td>
                  <td className="border border-gray-300 p-4">{new Date(order.order_date).toDateString()}</td>
                  <td className="border border-gray-300 p-4">{order.order_source}</td>
                  <td className="border border-gray-300 p-4">
                    <select
                      value={order.order_status}
                      onChange={(e) => handleSaveChanges(order.id,e.target.value,order.tracking_id)}
                      className="border border-gray-300 p-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="designed">Designed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="border border-gray-300">{order.users.email}</td>
                  <td className="border border-gray-300 p-4">
                    <input
                      type="text"
                      defaultValue={order.tracking_id}
                      onBlur={(e) => handleSaveChanges(order.id,order.order_status,e.target.value)}
                      className="border border-gray-300"
                    />
                  </td>
                  <td className="border border-gray-300 p-4 w-full whitespace-nowrap ">
                    
                      <div className="">Total: {order.total_amount}/Rs</div>
                      <div className="">Paid: {order.paid_amount}/Rs</div>
                      <div className="">Pending: {order.pending_amount}/Rs</div>
                      <button className="bg-green-400 w-full px-2 py-1 rounded-md" onClick={()=>{handleAmountChange(index)}}>Edit</button>
                   
                  </td>
                  <td className="border border-gray-300 p-4">
                    {order.urls.map(product => (
                      <div key={product.id} className="text-blue-600 hover:underline flex justify-between">
                        <div>
                        {product.product_name}
                        </div>
                        <div>
                        x{product.quantity}
                        </div>
                      </div>
                    ))}
                  </td>
                  <td className=" p-4 flex items-center gap-2">
                    <a href={`/superuser-portal/dashboard/${order.user_id}`}>
                      <img className="w-8 h-8" src="/eye.png" alt="View Order" />
                    </a>
                  
                    <FaTrash
                        className="w-7 h-7"
                        style={{ cursor: "pointer", color: "red" }}
                        title="Delete"
                        onClick={()=>handleDeleteUser(order.id)}
                      />
                  </td>
                  <td className="border border-gray-300 p-4">{order.operation_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fixed bottom-0  w-full gap-4 flex justify-center">
        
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
    </>
  );
}
