"use client";

import { useState } from "react";

export default function AddPrintingTeamUser() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/IamRoles/DesignTeamRole", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: data.message || "User added successfully." });
        setFormData({ name: "", email: "", password: "" });
      } else {
        setMessage({ type: "error", text: data.error || "Failed to add user" });
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Something went wrong" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="mb-6 font-extrabold text-2xl">Add Design Team User</h1>

      {message && (
        <div
          className={`mb-5 rounded-lg px-3 py-2 text-sm font-medium ${
            message.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-semibold" htmlFor="name">
              Name
            </label>
            <input
              className="w-full shadow-inner bg-gray-100 rounded-lg placeholder-black text-base p-3 border-none block mt-1"
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              autoFocus
              placeholder="Enter full name"
            />
          </div>

          <div className="mt-3">
            <label className="block text-sm font-semibold" htmlFor="email">
              Email
            </label>
            <input
              className="w-full shadow-inner bg-gray-100 rounded-lg placeholder-black text-base p-3 border-none block mt-1"
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="user@company.com"
            />
          </div>

          <div className="mt-3">
            <label className="block text-sm font-semibold" htmlFor="password">
              Password
            </label>
            <input
              className="w-full shadow-inner bg-gray-100 rounded-lg placeholder-black text-base p-3 border-none block mt-1"
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
              placeholder="Create a strong password"
            />
          </div>

          <div className="flex items-center justify-between mt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Adding..." : "Add User"}
            </button>

           
          </div>
        </form>

        {/* INSTRUCTIONS */}
        <aside>
          <div className="bg-gray-100 p-6 rounded">
            <h2 className="font-bold text-lg">Instructions</h2>
            <ul className="list-disc mt-3 list-inside space-y-1.5 text-sm text-gray-800">
              <li>
                Provide a valid <strong>Name</strong>, <strong>Email</strong>, and a strong{" "}
                <strong>Password</strong> to create a design team user.
              </li>
              <li>Avoid using offensive or inappropriate language in user details.</li>
              <li>Do not create multiple accounts for the same person.</li>
              <li>
                This user will be assigned the <strong>Design Team</strong> role.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
