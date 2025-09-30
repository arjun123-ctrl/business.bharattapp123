"use client"
import SuperNavbar from '@/app/components/SuperNavBar';
import axios from 'axios';
import { useRouter } from 'next/navigation';
// pages/index.js

import { useEffect, useState } from 'react';

const HomePage = () => {
  const [data, setData] = useState([]);
  const router = useRouter()

  const openProduct = (id)=>{
    router.push(`/superuser-portal/dashboard/${id}`)
  }

  useEffect(() => {
    const fetchData = async () => {
      const response = await axios.get('/api/superapi/get-urls');
      setData(response["data"]["urls"]);
    };

    fetchData();
  }, []);

  useEffect(()=>{
    console.log(data)
  },[data])
  return (
   <>
   <SuperNavbar/> 
   <div className="container mx-auto p-4 bg-white text-black min-h-screen">
   <h1 className="text-2xl font-bold mb-4">URL Tracker</h1>
   <div className="overflow-x-auto">
     <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-md">
       <thead>
         <tr className="bg-gray-200">
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">ID</th>
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">User ID</th>
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">Product ID</th>
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">URL</th>
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">Redirect URL</th>
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">App Name</th>
           <th className="py-2 px-4 border-b border-gray-200 text-left text-sm font-medium text-gray-600">Changed by</th>
         </tr>
       </thead>
       <tbody>
         {data?.map((item) => (
           <tr key={item.id} className="hover:bg-gray-100 cursor-pointer" onClick={()=>{openProduct(item.user_id)}}>
            
             <td className="py-2 px-4 border-b border-gray-200">{item.id}</td>
             <td className="py-2 px-4 border-b border-gray-200">{item.user_id}</td>
             <td className="py-2 px-4 border-b border-gray-200">{item.product_id}</td>
             <td className="py-2 px-4 border-b border-gray-200">{item.url}</td>
             <td className="py-2 px-4 border-b border-gray-200">{item.redirect_url}</td>
             <td className="py-2 px-4 border-b border-gray-200">{item.app_name}</td>
             <td className="py-2 px-4 border-b border-gray-200">{item.last_changed_by}</td>
           </tr>
         ))}
       </tbody>
     </table>
   </div>
 </div></>
  );
};

export default HomePage;
