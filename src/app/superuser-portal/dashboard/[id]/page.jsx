"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import QRCanvas from "@/app/components/QRCanvas";
import Modal from "@/app/components/Modal";
import Navbar from "@/app/components/Navbar";
import PurchasedProducts from "@/app/components/PurchasedProducts";
import EditUserModal from "@/app/components/EditUserModal";
import LoadingScreen from "@/app/components/LoadingScreen";
import SuperNavbar from "@/app/components/SuperNavBar";
import { toast } from "react-toastify";

export default function MasterUserDetails(context) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbLoad,setDbLoad] = useState(false)
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editUsermodalOpen, setEditUserModalOpen] = useState(false);
  const [redirect_url, setRedirectURL] = useState("");
  const [urlid, setUrlId] = useState("");
  const [appName, setAppName] = useState("");
  const [uuid, setUUID] = useState("");

  // Get user ID from the query parameters
  const { id } = context.params;
  

  const handleEditUserModalOpen = (user) => {
    setEditUserModalOpen(true);
  };

  const handleEditUserModalClose = () => {
    setEditUserModalOpen(false);
    window.location.reload();
  };

  const handleEditUrlModalOpen = (url, urlid, app, uuids) => {
    // console.log(urlid);
    setUrlId(urlid);
    setUUID(uuids);
    setRedirectURL(url);
    setAppName(app);
    setModalOpen(true);
  };

  const handleDeleteProduct=async(id)=>{
    console.log(id)
    const response = await axios.delete(`/api/superapi/delete-product/${id}`)
    if(response.data.message=="deleted"){
      toast.success("deleted")
    }else{
      toast.error("delete failed")
    }
  }

  const handleClose = async () => {
    setModalOpen(false);
    const response = await axios.get(`/api/superapi/get-users-api/${id}`);
    // console.log(response);
    setUser(response.data);
  };

  useEffect(() => {
    if (id) {
      const fetchUserData = async () => {
        try {
          const response = await axios.get(`/api/superapi/get-users-api/${id}`);
          // console.log(response);
          setUser(response.data);
        } catch (err) {
          setError("Failed to fetch user details.");
        } finally {
          setLoading(false);
        }
      };
      fetchUserData();
    }
  }, [id]);

  if (loading) return <div className="text-center">Loading...</div>;
  if (error) return <div className="text-center text-red-500">{error}</div>;

  return (
    <>
     <SuperNavbar/>
      {dbLoad&&<LoadingScreen/>}
      <div className="w-full h-full text-black bg-white">
        {modalOpen && (
          <Modal
            url={redirect_url}
            id={urlid}
            onClose={handleClose}
            app={appName}
            uuid={uuid}
          />
        )}

        {editUsermodalOpen && (
          <EditUserModal
            user={user["userRows"][0]}
            onClose={handleEditUserModalClose}
            setLoad={setDbLoad}
          />
        )}
        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex">
            <h2 className="text-xl font-semibold mb-2">User Information</h2>
            <img
              onClick={handleEditUserModalOpen}
              className="w-[3%]"
              src="/edit.png"
              alt=""
            />
          </div>
          <p>
            <strong>Name:</strong> {user.userRows[0].name}
          </p>
          <p>
            <strong>Email:</strong> {user.userRows[0].email}
          </p>
          <p>
            <strong>Business Name:</strong> {user.userRows[0].business_name}
          </p>

          {user.product.map((product, index) => {
            const associatedUrls = user.urls.filter(
              (item) => item.product_id === product.id
            );

            return (
              <PurchasedProducts
                key={index}
                count={index}
                urls={associatedUrls}
                product={product}
                productType={product.type}
                handleOpen={handleEditUrlModalOpen}
                privellage="superadmin"
                func={handleDeleteProduct}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
