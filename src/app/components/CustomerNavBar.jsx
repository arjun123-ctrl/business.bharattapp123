"use client";

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FaClipboardList, FaBars, FaShoppingCart, FaKey, FaSignOutAlt, FaThumbsDown } from 'react-icons/fa';
import { ImCross } from "react-icons/im";
import Link from 'next/link';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Joyride from "react-joyride";

const CustomerNavBar = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [mounted, setMounted] = useState(false);
  const [runTour, setRunTour] = useState(false);

  useEffect(() => {
    setUsername(Cookies.get("user_name"));
    setMounted(true);
    const seenTour = Cookies.get("navbar_tour_seen");
    if (!seenTour) {
      setRunTour(true);
      Cookies.set("navbar_tour_seen", "true", { expires: 365 });
    }
  }, []);

  const steps = [
    {
      target: ".navbar-logo",
      content: "Click here to go to your products home page.",
    },
    {
      target: ".hamburger-btn",
      content: "Click to open your navigation menu.",
    },
    {
      target: ".menu-buy",
      content: "Buy more products from Bharattapp store.",
      placement: "right",
    },
    {
      target: ".menu-products",
      content: "Access your purchased products here.",
    },
    {
      target: ".menu-password",
      content: "Change your account password securely.",
    },
    {
      target: ".menu-reviews",
      content: "This feature is for premium users. The user is displaying only negative reviews, which are not shown on Google Reviews.",
    },
    {
      target: ".menu-logout",
      content: "Logout from your account securely.",
    },
  ];

  const handleJoyrideCallback = (data) => {
    const { index, type } = data;

    if (type === 'step:before') {
      if (index === 1) {
        document.querySelector('.hamburger-btn')?.click();
      }
      if (index >= 2) {
        const stepTargets = [
          ".menu-buy",
          ".menu-products",
          ".menu-password",
          ".menu-reviews",
          ".menu-logout"
        ];
        const targetSelector = stepTargets[index - 2];
        document.querySelector(targetSelector)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleLogout = () => {
    Cookies.remove('user_id');
    Cookies.remove('user_name');
    Cookies.remove('user_email');
    router.push('/auth/user-login');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      {mounted && (
        <Joyride
          steps={steps}
          run={runTour}
          continuous
          scrollToFirstStep
          showSkipButton
          callback={handleJoyrideCallback}
          styles={{
            options: {
              zIndex: 10000,
              primaryColor: "#0D2B7F",
              backgroundColor: "#ffffff",
              textColor: "#333",
            },
          }}
        />
      )}
      <nav className="bg-gray-800 p-4 fixed top-0 left-0 w-full z-50">
        <ToastContainer />
        <div className="flex items-center justify-between">
          <div className="flex items-center navbar-logo">
            <Link href="/my-products/Home">
              <Image src="/Logo.png" alt="Bharattap Logo" width={60} height={60} />
            </Link>
            <span className="ml-3 text-gray-100 text-lg font-medium tracking-tight">
              Hey, {username.substring(0, 9)}!
            </span>
          </div>
          <div>
            <button onClick={toggleMenu} className="hamburger-btn text-white focus:outline-none">
              <FaBars size={24} />
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`fixed top-0 right-0 h-full bg-gray-900 text-white w-64 transform transition-transform duration-300 z-50 ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4">
          <div className='flex justify-between'>
            <div className="text-xl font-semibold mb-4">Menu</div>
            <ImCross onClick={toggleMenu} className='mb-4' />
          </div>
          <ul>
            <li>
              <a
                href="https://www.bharattapp.com"
                className="menu-buy flex items-center block w-full text-left px-4 py-2 rounded-md text-indigo-100 hover:bg-indigo-700 hover:text-white transition-colors"
              >
                <FaShoppingCart className="mr-2" />
                Buy More
              </a>
            </li>
            <li>
              <Link
                href="/my-products/Home"
                className="menu-products flex items-center block w-full text-left px-4 py-2 mt-2 rounded-md text-indigo-100 hover:bg-blue-700 hover:text-white transition-colors"
              >
                <FaKey className="mr-2" />
                My Products
              </Link>
            </li>
            <li>
              <Link
                href="ManagePassword"
                className="menu-password flex items-center block w-full text-left px-4 py-2 mt-2 rounded-md text-indigo-100 hover:bg-blue-700 hover:text-white transition-colors"
              >
                <FaKey className="mr-2" />
                Change Password
              </Link>
            </li>
            <li>
              <Link
                href="/my-products/NegativeReviews"
                className="menu-reviews flex items-center block w-full text-left px-4 py-2 mt-2 rounded-md text-indigo-100 hover:bg-blue-700 hover:text-white transition-colors"
              >
                <FaThumbsDown className="mr-2" />
                Negative Reviews
              </Link>
            </li>
            <li>
              <button
                onClick={handleLogout}
                className="menu-logout flex items-center block w-full text-left px-4 py-2 mt-2 rounded-md text-red-100 hover:bg-red-700 hover:text-white transition-colors"
              >
                <FaSignOutAlt className="mr-2" />
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>

      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-40"
          onClick={toggleMenu}
        />
      )}
    </>
  );
};

export default CustomerNavBar;
