"use client";
import { useState } from "react";
import {
  Home,
  UserCheck,
  Truck,
  CreditCard,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Clock,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DispatchTeamDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const revenueData = [
    { day: "Mon", revenue: 20000 },
    { day: "Tue", revenue: 50000 },
    { day: "Wed", revenue: 15000 },
    { day: "Thu", revenue: 30000 },
    { day: "Fri", revenue: 35000 },
    { day: "Sat", revenue: 42000 },
    { day: "Sun", revenue: 60000 },
  ];

  const ongoingDeliveries = [
    { destination: "Gra - Taiwo", rider: "Inayah Amaar", time: "10:04", spent: "5h", color: "bg-red-500" },
    { destination: "Gra - Taiwo", rider: "Inayah Amaar", time: "10:04", spent: "1h", color: "bg-green-500" },
    { destination: "Gra - Taiwo", rider: "Inayah Amaar", time: "10:04", spent: "1h", color: "bg-green-500" },
    { destination: "Gra - Taiwo", rider: "Inayah Amaar", time: "10:04", spent: "5h", color: "bg-red-500" },
  ];

  const users = [
    { id: 1, name: "Inayah Amaar", role: "Rider", docs: "4/4", status: "Approved", statusColor: "green", date: "21-01-2024", time: "18:04" },
    { id: 2, name: "Inayah Amaar", role: "Rider", docs: "4/4", status: "Pending", statusColor: "yellow", date: "21-01-2024", time: "18:04" },
    { id: 3, name: "Inayah Amaar", role: "Client", docs: "2/4", status: "Rejected", statusColor: "red", date: "21-01-2024", time: "18:04" },
  ];

  const menuItems = [
    { label: "Dashboard", icon: Home },
    { label: "KYC Management", icon: UserCheck },
    { label: "Deliveries", icon: Truck },
    { label: "Transactions", icon: CreditCard },
    { label: "Withdrawal Requests", icon: CreditCard },
    { label: "Messages", icon: MessageSquare },
    { label: "Analytics", icon: BarChart3 },
    { label: "Settings", icon: Settings },
    { label: "Logout", icon: LogOut },
  ];

  return (
    <div className="flex min-h-screen bg-green-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-5">
        <h1 className="text-2xl font-bold text-green-600 mb-6">SwiftLink</h1>
        <nav className="space-y-2">
          {menuItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => setActiveMenu(label)}
              className={`flex items-center w-full px-4 py-2 text-sm rounded-lg transition ${
                activeMenu === label
                  ? "bg-green-100 text-green-600 font-semibold"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon className="w-4 h-4 mr-3" />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Dashboard */}
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
          <div className="flex items-center gap-4">
            <Clock className="text-gray-500 w-5 h-5" />
            <Bell className="text-gray-500 w-5 h-5" />
            <img
              src="https://i.pravatar.cc/40"
              alt="user"
              className="rounded-full w-10 h-10"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg p-5 shadow-md">
            <h3 className="text-gray-500">Active Users</h3>
            <p className="text-2xl font-bold">250</p>
          </div>
          <div className="bg-white rounded-lg p-5 shadow-md">
            <h3 className="text-gray-500">Active Deliveries</h3>
            <p className="text-2xl font-bold">32</p>
          </div>
          <div className="bg-white rounded-lg p-5 shadow-md">
            <h3 className="text-gray-500">Average Ratings</h3>
            <p className="text-2xl font-bold">4.8</p>
          </div>
        </div>

        {/* Ongoing + Chart */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Ongoing Deliveries */}
          <div className="bg-white rounded-lg p-5 shadow-md">
            <h3 className="font-semibold mb-4">Ongoing Delivery</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th>Destination</th>
                  <th>Rider</th>
                  <th>Start Time</th>
                  <th>Time Spent</th>
                </tr>
              </thead>
              <tbody>
                {ongoingDeliveries.map((d, i) => (
                  <tr key={i} className="border-t">
                    <td>{d.destination}</td>
                    <td className="font-semibold">{d.rider}</td>
                    <td>{d.time}</td>
                    <td>
                      <span
                        className={`px-2 py-1 rounded-full text-white text-xs ${d.color}`}
                      >
                        {d.spent}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Revenue Chart */}
          <div className="bg-white rounded-lg p-5 shadow-md">
            <h3 className="font-semibold mb-4">Total Revenue</h3>
            <p className="text-xl font-bold text-green-600 mb-4">₦460,985</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg p-5 shadow-md">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th>S/N</th>
                <th>Name</th>
                <th>Role</th>
                <th>Documents</th>
                <th>Status</th>
                <th>Registration Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={i} className="border-t">
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.role}</td>
                  <td>{u.docs}</td>
                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        u.statusColor === "green"
                          ? "bg-green-100 text-green-700"
                          : u.statusColor === "yellow"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td>{u.date} {u.time}</td>
                  <td>
                    <button className="text-green-600 hover:underline">👁️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
