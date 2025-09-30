"use client";
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function CheckEmail() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
const router =  useRouter()
  const checkEmailExists = async () => {

    setIsLoading(true);
    setMessage('');
    try {
      const response = await axios.post('/api/check-user', { email });
      
      if(response.data.message === "user already exist"){
        setMessage("user exist taking you to orders page ..")
        setTimeout(()=>{
            router.push(`/operations/users/new-order?userid=${response.data.userid}&business_name=${response.data.business_name}&name=${response.data.name}`)
        },2000)
      }else{
        setMessage("no such user taking you to user page..")
        setTimeout(()=>{
            router.push(`/operations/users/new-user?userdata=${email}`)
        },2000)
      }
    } catch (error) {
      setMessage('Error checking user.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 shadow-md rounded-md">
        <h2 className="text-2xl text-black font-semibold text-center mb-6">Check User Exist</h2>
        <form>
          <input
            type="email"
            className="w-full text-black p-3 border rounded-md mb-4"
            placeholder="Enter your email or mobile"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
          type='submit'
            onClick={checkEmailExists}
            className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600"
            disabled={isLoading}
          >
            {isLoading ? 'Checking...' : 'Check User'}
          </button>
        </form>
        {message && <p className="mt-4 text-center text-black">{message}</p>}
      </div>
    </div>
  );
}


//5.883 
//6.236 