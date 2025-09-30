import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function EditUserModal({ user,onClose,setLoad }) {
    // console.log(user)
  const [name,setName] = useState(user.name)
  const [email,setEmail] = useState(user.email)
  const [businessName,setBusinessName] = useState(user.business_name)
  const handleUpdate = async () => {
    try {
      setLoad(true)
      // Trigger API call using Axios to update the redirect URL
      const response = await axios.post("/api/update-user", {
        id:user.id,
        name, // Send id and new URL in the request body
        email,
        business_name:businessName
      });
      console.log(response);
      setLoad(false)
      if (response.data.message === "user updated successfully") {
        toast.success("user updated successfully!");
        onClose(); // Close the modal
      } else {
        toast.error("Failed to update user");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Error updating user");
      setLoad(false)
    }
  };

  return (
    <div className="modal">
      <div className="modal-content flex flex-col p-2">
        <h3 className="text-2xl p-2">Update User</h3>

        <input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={name}
          placeholder="Enter name"
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={email}
          placeholder="Enter email"
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={businessName}
          placeholder="Enter Business Name"
          onChange={(e) => setBusinessName(e.target.value)}
        />
        <div className="flex justify-between mt-2 gap-2">
          <button
            className="p-2 border-2 border-green-300 rounded-lg w-full"
            onClick={handleUpdate}
          >
            Update User
          </button>
          <button
            className="p-2 border-2 border-red-300 rounded-lg w-full"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
      <style jsx>{`
        .modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .modal-content {
          background: white;

          border-radius: 5px;
        }
      `}</style>
    </div>
  );
}
