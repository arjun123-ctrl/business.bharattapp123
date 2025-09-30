"use client";
import { useState } from "react";
import TotalOrderDetailComponent from "@/app/components/DesignTeamDashboardComponent/TotalOrderDetail";
import PickedOrderComponent from "@/app/components/DesignTeamDashboardComponent/PickedOrderComponent";
import { Folder, FileText } from "lucide-react";
import ConfirmedDesignComponent from "@/app/components/DesignTeamDashboardComponent/ConfirmedDesignComponent";

export default function DesignTeamDashboard() {
  // ✅ Default "total" set kiya hai
  const [activeCard, setActiveCard] = useState("total");

  return (
    <div className="flex h-screen bg-[#f9fafb] text-gray-900 font-sans">
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b bg-white px-6 py-4">
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Search anything..."
              className="px-3 py-2 border rounded-lg text-sm"
            />
            {/* 👉 Yahan Title add karo */}
            <span className="text-lg font-bold uppercase text-gray-700">
              DESIGN TEAM DASHBOARD
            </span>
          </div>
        </header>

        {/* Quick Access */}
        <section className="px-6 py-4 bg-gray-50 border-b">
          <h2 className="font-semibold mb-3">Quick Access</h2>
          <div className="grid grid-cols-4 gap-4">
            <div
              className={`p-4 border rounded-lg shadow-sm cursor-pointer ${
                activeCard === "total" ? "bg-blue-50" : "bg-white"
              }`}
              onClick={() => setActiveCard("total")}
            >
              <Folder className="text-blue-600 mb-2" />
              <p className="font-medium">Total Orders</p>
            </div>
            <div
              className={`p-4 border rounded-lg shadow-sm cursor-pointer ${
                activeCard === "picked" ? "bg-blue-50" : "bg-white"
              }`}
              onClick={() => setActiveCard("picked")}
            >
              <Folder className="text-blue-600 mb-2" />
              <p className="font-medium">Picked Order</p>
            </div>

            <div
              className={`p-4 border rounded-lg shadow-sm cursor-pointer ${
                activeCard === "confirmed" ? "bg-blue-50" : "bg-white"
              }`}
              onClick={() => setActiveCard("confirmed")}
            >
              <Folder className="text-blue-600 mb-2" />
              <p className="font-medium">Confirmed Order</p>
            </div>
          </div>
        </section>

        {/* Dashboard Body */}
        <section className="flex-1 flex px-6 py-4 gap-6">
          <div className="flex-1 bg-white rounded-lg border shadow-sm">
            <div className="px-4 py-3 border-b font-medium flex justify-between items-center">
              <span>Dashboard</span>
            </div>

            {/* 👉 Conditional Render */}
            {activeCard === "total" && <TotalOrderDetailComponent />}
            {activeCard === "picked" && (
              <div className="p-4">
                <PickedOrderComponent />
              </div>
            )}
            {activeCard === "confirmed" && (
              <p className="p-4">
                <ConfirmedDesignComponent />
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
