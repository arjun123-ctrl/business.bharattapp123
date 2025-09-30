"use client";

import { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
// import { Great_Vibes } from "next/font/google";

import SidebarLayout from "@/app/components/ShopifyOrderList";
import AnalysisDateSales from "@/app/components/AnalysisDateSales";
import Navbar from "@/app/components/Navbar";
import SalesEmployeeReport from "@/app/components/SalesEmployeeReport";
import AddPrintingTeamUser from "@/app/components/Roles/designRole";
import PrintingTeamRole from "@/app/components/Roles/printingRole";
import DispatchRole from "@/app/components/Roles/dispatchRole";

// icons
import { Palette, Printer, Truck } from "lucide-react";

export default function OrdersPage() {
  const [activePage, setActivePage] = useState("dashboard");
  const [open, setOpen] = useState({ analytics: true });

  // read cookies
  const [user, setUser] = useState({
    id: "",
    email: "",
    name: "Guest User",
    type: "Member",
  });

  useEffect(() => {
    setUser({
      id: Cookies.get("operation_id") || "",
      email: Cookies.get("operation_email") || "",
      name: Cookies.get("operation_name") || "Guest User",
      type: Cookies.get("operation_type") || "Member",
    });
  }, []);

  // avatar initials
  const initials = useMemo(() => {
    const n = (user.name || "").trim();
    if (!n) return "GU";
    const parts = n.split(/\s+/);
    const first = parts[0]?.[0] || "";
    const last = parts[1]?.[0] || "";
    return (first + (last || "")).toUpperCase();
  }, [user.name]);

  // ✅ plain JS (no TS types in .jsx)
  const toggle = (key) => setOpen((s) => ({ ...s, [key]: !s[key] }));

  // nav item with icon (JS props; no : any)
  const NavItem = ({ children, active, onClick, Icon, badge }) => (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 py-2 px-4 text-[15px] font-medium transition-all outline-none
        border-l-4 ${
          active
            ? "border-l-rose-600 text-rose-600 bg-rose-50"
            : "border-l-transparent text-gray-700 hover:border-l-rose-600 hover:text-rose-600"
        }`}
    >
      {Icon ? <Icon size={18} className="shrink-0" /> : <span className="mr-4 h-5 w-5" />}
      <span className="flex-1 text-left">{children}</span>
      {badge ? (
        <span className="ml-auto rounded-full bg-rose-600 px-2 text-xs text-white">{badge}</span>
      ) : null}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ===== Fixed Sidebar (rose accent) ===== */}
      <aside className="fixed left-0 top-0 z-20 h-screen w-64 pb-10">
        <div className="flex h-full flex-col overflow-y-auto rounded-tr-lg rounded-br-lg bg-white pt-5 shadow-md">
          {/* TOP: OPERATION NAME & TYPE (ALL CAPS) */}
          <div className="px-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white text-lg font-semibold">
                {initials}
              </div>
              <div className="flex flex-col">
                <h3 className="text-base font-semibold text-gray-800 uppercase">{user.name}</h3>
                <p className="text-[11px] text-gray-500 uppercase">{user.type}</p>
              </div>
            </div>
          </div>

          {/* SECTION: Analytics */}
          <span className="ml-3 mt-10 mb-2 block text-xs font-semibold text-gray-500">Analytics</span>

          <div className="mt-3 flex flex-1 flex-col">
            <nav className="flex-1">
              {/* Dashboard */}
              <a
                onClick={() => setActivePage("dashboard")}
                className={`flex cursor-pointer items-center border-l-4 py-2 px-4 text-[15px] font-medium outline-none transition-all duration-100 ease-in-out ${
                  activePage === "dashboard"
                    ? "border-l-rose-600 text-rose-600 bg-rose-50"
                    : "border-l-transparent text-gray-700 hover:border-l-rose-600 hover:text-rose-600"
                }`}
              >
                <svg
                  className="mr-4 h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Dashboard
              </a>

              {/* Collapsible: Analytics */}
              <div className="relative">
                <button
                  onClick={() => toggle("analytics")}
                  className="relative flex w-full items-center py-3 px-4 text-[15px] font-medium text-gray-700 outline-none transition-all duration-100 ease-in-out hover:text-rose-600"
                >
                  <span className="mr-5 w-5">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </span>
                  Analytics
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`absolute right-0 top-4 mr-5 h-4 text-gray-600 transition ${
                      open.analytics ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <ul
                  className={`m-2 flex flex-col overflow-hidden rounded-xl bg-gray-100 font-medium transition-all duration-300 ${
                    open.analytics ? "max-h-96" : "max-h-0"
                  }`}
                >
                  <li>
                    <NavItem
                      active={activePage === "date_sales"}
                      onClick={() => setActivePage("date_sales")}
                    >
                      Date_Sale
                    </NavItem>
                  </li>
                  <li>
                    <NavItem
                      active={activePage === "sales_employee_report"}
                      onClick={() => setActivePage("sales_employee_report")}
                    >
                      Sales Employee Report
                    </NavItem>
                  </li>
                </ul>
              </div>
            </nav>

            {/* ===== SECTION: Bharattapp Roles ===== */}
            <span className="ml-3 mt-10 mb-2 block text-xs font-semibold text-gray-500">
              Bharattapp Roles
            </span>

            <nav className="flex-1">
              <NavItem
                Icon={Palette}
                active={activePage === "role_one"}
                onClick={() => setActivePage("role_one")}
              >
                Design
              </NavItem>

              <NavItem
                Icon={Printer}
                active={activePage === "role_two"}
                onClick={() => setActivePage("role_two")}
              >
                Production
              </NavItem>

              <NavItem
                Icon={Truck}
                active={activePage === "role_three"}
                onClick={() => setActivePage("role_three")}
              >
                Logistics
              </NavItem>
            </nav>

            {/* (Optional) Content Management */}
            <span className="ml-3 mt-10 mb-2 block text-xs font-semibold text-gray-500">
              Content Management
            </span>
            <nav className="flex-1">
              <a className="flex cursor-pointer items-center gap-3 py-2 px-4 text-[15px] font-medium text-gray-700 outline-none transition-all duration-100 ease-in-out hover:border-l-4 hover:border-l-rose-600 hover:text-rose-600">
                <svg
                  className="h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
                Blogs
              </a>
            </nav>
          </div>
        </div>
      </aside>

      {/* ===== Main Content (shifted) ===== */}
      <main className="ml-64 min-h-screen bg-gray-100">
        <Navbar />
        <div className="p-6">
          {/* Heading in Great Vibes */}
          {/* <h1
            className={`${greatVibes.className} text-[34px] md:text-[42px] leading-tight text-sky-700`}
            aria-label="BHARATTAPP SHOPIFY DATA"
          >
            Bharattapp Shopify Data
          </h1> */}

          <div className="mt-4 rounded-lg bg-white p-5 shadow-sm">
            {activePage === "dashboard" && <SidebarLayout />}
            {activePage === "date_sales" && <AnalysisDateSales />}
            {activePage === "sales_employee_report" && <SalesEmployeeReport />}
            {activePage === "role_one" && <AddPrintingTeamUser />}
            {activePage === "role_two" && <PrintingTeamRole />}
            {activePage === "role_three" && <DispatchRole />}
          </div>
        </div>
      </main>
    </div>
  );
}
