'use client';
import { useState, useEffect } from 'react';
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const OperationsLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  // Agar already login h to type ke hisaab se redirect kar do
  useEffect(() => {
    if (Cookies.get("operation_id")) {
      const type = Cookies.get("operation_type");
      redirectByType(type);
    }
  }, []);

  // Redirect by type
  const redirectByType = (type) => {
    switch (type) {
      case "operations":
        router.push('/operations/dashboard');
        break;
      case "designTeam":
        router.push('/operations/DesignTeamDashboard');
        break;
      case "printingTeam":
        router.push('/operations/PrintingTeamDashboard');
        break;
      case "dispatchTeam":
        router.push('/operations/DispatchTeamDashboard');
        break;
      default:
        router.push('/'); // fallback
    }
  };

  // Form submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch('/api/operation-team-login', {   // ✅ correct API endpoint
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (data.success) {
      toast.success("Logging in...");

      // ✅ Cookies set karo
      Cookies.set("operation_id", data.operation_id, { expires: 1 });
      Cookies.set("operation_email", data.operation_email, { expires: 1 });
      Cookies.set("operation_name", data.operation_name, { expires: 1 });
      Cookies.set("operation_type", data.operation_type, { expires: 1 });

      // ✅ Redirect by type
      redirectByType(data.operation_type);
    } else {
      toast.error(data.message || "Incorrect Credentials");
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
              className="w-full p-2 border border-gray-300 text-black rounded focus:outline-none focus:border-blue-500"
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
              className="w-full p-2 border border-gray-300 text-black rounded focus:outline-none focus:border-blue-500"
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

export default OperationsLoginPage;
