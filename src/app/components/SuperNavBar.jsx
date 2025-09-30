// components/Navbar.js
import Link from 'next/link';
import { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import toastify CSS
export default function SuperNavbar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="bg-[#FF7D1C] text-black border-2 border-black px-4 py-3 shadow-md">
      <div className="flex justify-between items-center">
        <div className="text-2xl font-bold">
          <Link href="/superuser-portal/dashboard">Bharattapp Super</Link>
        </div>

        {/* Hamburger Menu for small screens */}
        <div className="md:hidden">
          <button
            onClick={toggleMenu}
            className="text-white focus:outline-none"
          >
            {isOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Links */}
        <div
          className={`md:flex space-x-6 items-center ${
            isOpen ? 'block' : 'hidden'
          } md:block`}
        >
          
          <Link href="/superuser-portal/dashboard">
            Users
          </Link>
          <Link href="/superuser-portal/orders">
            Orders
          </Link>
          <Link href="/superuser-portal/Analytics">
            Analytics
          </Link>
          <Link href="/superuser-portal/Tracker">
            URL Tracker
          </Link>

          
        </div>
      </div>
      <ToastContainer />
    </nav>
  );
}
