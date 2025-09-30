import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function AmountEdit({ data, onClose }) {
  const [total_amount, setTotalAmount] = useState(data?.total_amount);
  const [paid_amount, setPaidAmount] = useState(data?.paid_amount);
  const [pending_amount, setPendingAmount] = useState(data?.pending_amount);

  const handleUpdate = async () => {
    try {
      // Trigger API call using Axios to update the redirect URL
      const response = await axios.put(`/api/get-orders/${data.id}`, {
       total_amount,
       paid_amount,
       pending_amount
      });
      // console.log(response);
      if (response.data.message === "Order updated successfully") {
        toast.success("Amount updated successfully")
        onClose(); // Close the modal
      } else {
        toast.error("Failed to update Amount");
      }
    } catch (error) {
      console.error("Error updating Amount:", error);
      toast.error("Error updating Amount");
    }finally{
        window.location.reload()
    }
  };

  return (
    <div className="modal bg-white text-black">
      <div className="modal-content flex flex-col p-2">
        <h3 className="text-2xl p-2">Update Amount</h3>

        <div className="flex gap-4 whitespace-nowrap items-center justify-between">
          <label>Enter Total Amount:</label>
          <input
            className="w-full border-b-2 p-2 text-right"
            type="number"
            defaultValue={total_amount}
            placeholder="Enter Total Amount"
              onChange={(e) => setTotalAmount(e.target.value)}
          />
        </div>

        <div className="flex gap-4 whitespace-nowrap items-center">
          <label>Enter Paid Amount:</label>
          <input
            className="w-full border-b-2 p-2 text-right"
            type="number"
            defaultValue={paid_amount}
            placeholder="Enter Paid Amount"
              onChange={(e) => setPaidAmount(e.target.value)}
          />
        </div>
        <div className="flex gap-4 whitespace-nowrap items-center">
          <label>Enter Pending Amount:</label>
          <input
            className="w-full border-b-2 p-2 text-right"
            type="number"
            defaultValue={pending_amount}
            placeholder="Enter Pending Amount"
              onChange={(e) => setPendingAmount(e.target.value)}
          />
        </div>
        <div className="flex justify-between mt-2 gap-2">
          <button
            className="p-2 border-2 border-green-300 rounded-lg w-full"
            onClick={handleUpdate}
          >
            Update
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
