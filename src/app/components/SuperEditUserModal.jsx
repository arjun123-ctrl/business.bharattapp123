import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import LoadingScreen from "./LoadingScreen";

export default function SuperEditUserModal({data,onClose}) {
    console.log(data)
    const[name,setName] = useState(data?.name)
    const[email,setEmail] = useState(data?.email)
    const[business_name,setBusinessName] = useState(data.business_name?data.business_name:"")
    const[password,setPassword] = useState(data?.password)
    const [loading,setLoading] = useState(false)




  const handleUpdate = async () => {
    try {
      // Trigger API call using Axios to update the redirect URL
      setLoading(true)
      const response = await axios.put("/api/superapi/get-users-api", {
        name,
        email, // Send id and new URL in the request body
        business_name,
        password,
        id:data.id
      });
      // console.log(response);

      if (response.data.message === "url updated successfully") {
        toast.success("URL updatated successfully")
       
        onClose(); // Close the modal
      } else {
        toast.error("Failed to update URL");
      }
    } catch (error) {
      console.error("Error updating URL:", error);
      toast.error("Error updating URL");
    }finally{
      setLoading(false)
      onClose()
    }
  };

  return (
    <div className="modal text-black">
      {
        !loading ? <div className="modal-content flex flex-col p-2">
        <h3 className="text-2xl p-2">Update User Details</h3>

        <input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={name}
          placeholder="Enter Name"
          onChange={(e) => setName(e.target.value)}
        />

        {data.type!= "operations" &&<input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={business_name}
          placeholder="Enter Business Name"
          onChange={(e) => setBusinessName(e.target.value)}
        />}
         <input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={email}
          placeholder="Enter Email"
          onChange={(e) => setEmail(e.target.value)}
        />
         <input
          className="w-full border-b-2 p-2"
          type="text"
          defaultValue={password}
          placeholder="Enter Password"
          onChange={(e) => setPassword(e.target.value)}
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
      </div>:<LoadingScreen/>
      }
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
