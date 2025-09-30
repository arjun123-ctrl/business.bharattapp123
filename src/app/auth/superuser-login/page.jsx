'use client';
import { useState,useEffect } from 'react';
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import toastify CSS
import axios from 'axios';
const SuperUserLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter()

  
    useEffect(()=>{
      if(Cookies.get("token"))
        router.push('/superuser-portal/dashboard');
    },[])
 
  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await axios.post('/api/superapi/superauth', {
      username:email,password
    });
    
    if (res.data.message==="Logged in") {
      toast.success("Logging in..")
      Cookies.set("token", res.data.token, { expires: 1 });

      router.push('/superuser-portal/dashboard');
    }else{
      toast.error("Incorrect Credentials")
    }
  };

  return (

    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <ToastContainer/>
      <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-center text-black mb-6">Login</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-black mb-2" htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-2 border border-black-300 text-black rounded focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="mb-6">
            <label className="block text-black mb-2" htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-2 border text-black border-gray-300 rounded focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-200"
          >
            Login
          </button>
        </form>
        
      </div>
    </div>
  );
};

export default SuperUserLoginPage;
