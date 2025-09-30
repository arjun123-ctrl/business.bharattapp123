"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "@/app/components/Modal";
import Navbar from "@/app/components/Navbar";
import PurchasedProducts from "@/app/components/PurchasedProducts";
import EditUserModal from "@/app/components/EditUserModal";
import LoadingScreen from "@/app/components/LoadingScreen";
import BasePage from "@/app/components/Designing/BasePage";

export default function UserDetails(context) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbLoad, setDbLoad] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editUsermodalOpen, setEditUserModalOpen] = useState(false);
  const [redirect_url, setRedirectURL] = useState("");
  const [urlid, setUrlId] = useState("");
  const [appName, setAppName] = useState("");
  const [uuid, setUUID] = useState("");
  const [designMode, setDesignMode] = useState(false);
  const [designData, setDesignData] = useState({ product: "", urls: [] });
  const [selectedPlan, setSelectedPlan] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(0);
  const [premiumInfo, setPremiumInfo] = useState(null);

  const plans = [
    { name: "rise", months: 3 },
    { name: "spark", months: 7 },
    { name: "edge", months: 12 },
  ];

  const router = useRouter();
  const { id } = context.params;

  const handleEditUserModalOpen = () => setEditUserModalOpen(true);
  const handleEditUserModalClose = () => {
    setEditUserModalOpen(false);
    window.location.reload();
  };

  const handleEditUrlModalOpen = (url, urlid, app, uuids) => {
    setUrlId(urlid);
    setUUID(uuids);
    setRedirectURL(url);
    setAppName(app);
    setModalOpen(true);
  };

  const handleClose = async () => {
    setModalOpen(false);
    const response = await axios.get(`/api/users/${id}`);
    setUser(response.data);
  };

  const handleDesignMode = (product, urls) => {
    setDesignData({ product: product, urls: urls });
    setDesignMode(true);
  };

  const handleActivatePlan = async () => { 
    if (!selectedPlan || !selectedDuration || !user?.userRows?.[0]?.id) {
      toast.error("Please select a plan");
      return;
    }

    try {
      const res = await axios.post("/api/PremiumPlanGenerate", {
        user_id: user.userRows[0].id,
        pack_name: selectedPlan.toLowerCase(),
        months: selectedDuration,
      });

      if (res.status === 200) {
        toast.success("Plan activated successfully!");
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error(res.data?.error || "Plan activation failed");
      }
    } catch (err) {
      console.error("Activate plan error:", err);
      toast.error("Something went wrong");
    }
  };

  const handleChangePlan = async () => {
    if (!selectedPlan || !user?.userRows?.[0]?.id) {
      toast.error("Please select a different plan");
      return;
    }

    try {
      const res = await axios.patch("/api/update-user-plan", {
        user_id: user.userRows[0].id,
        pack_name: selectedPlan.toLowerCase(),
      });

      if (res.status === 200) {
        toast.success("Plan changed successfully!");
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error(res.data?.error || "Failed to update plan");
      }
    } catch (err) {
      console.error("Update plan error:", err);
      toast.error("Something went wrong");
    }
  };

  const fetchPremiumInfo = async (user_id) => {
    try {
      const res = await axios.post("/api/FecthPremiumUser", {
        user_id: user_id,
      });
      if (res.status === 200) {
        setPremiumInfo(res.data.data);
      }
    } catch (error) {
      setPremiumInfo(null);
    }
  };

  useEffect(() => {
    if (id) {
      const fetchUserData = async () => {
        try {
          const response = await axios.get(`/api/users/${id}`);
          setUser(response.data);
          const uid = response.data?.userRows?.[0]?.id;
          if (uid) await fetchPremiumInfo(uid);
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
      {designMode && (
        <BasePage
          businessName={user.userRows[0].business_name}
          designData={designData}
          onClose={() => setDesignMode(false)}
        />
      )}
      <Navbar />
      {dbLoad && <LoadingScreen />}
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
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold mb-2">User Information</h2>
            <img
              onClick={handleEditUserModalOpen}
              className="w-[24px] cursor-pointer"
              src="/edit.png"
              alt="edit"
            />
          </div>
          <p><strong>Name:</strong> {user.userRows[0].name}</p>
          <p><strong>Email:</strong> {user.userRows[0].email}</p>
          <p><strong>Business Name:</strong> {user.userRows[0].business_name}</p>

          {/* 💎 Premium Info */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Premium Plan</h3>
            {premiumInfo ? (
              <>
                <p className="text-green-700 mb-2">
                  ✅ Active Plan: <strong>{premiumInfo.pack_name}</strong> (Expires: {new Date(premiumInfo.expiration_date).toLocaleDateString()})
                </p>
                <div className="flex items-center gap-4">
                  <select
                    className="border p-2 rounded-md"
                    onChange={(e) => {
                      const selected = plans.find(
                        (p) => p.name.toLowerCase() === e.target.value.toLowerCase()
                      );
                      setSelectedPlan(selected?.name || "");
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>Change Plan</option>
                    {plans.filter(p => p.name.toLowerCase() !== premiumInfo.pack_name.toLowerCase()).map((plan, idx) => (
                      <option key={idx} value={plan.name}>{plan.name}</option>
                    ))}
                  </select>
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    onClick={handleChangePlan}
                  >
                    Change Plan
                  </button>
                </div>
              </>
            ) : (
              <>
                <select
                  className="border p-2 rounded-md mr-4"
                  onChange={(e) => {
                    const selected = plans.find((p) => p.name === e.target.value);
                    setSelectedPlan(selected?.name || "");
                    setSelectedDuration(selected?.months || 0);
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>Select Plan</option>
                  {plans.map((plan, idx) => (
                    <option key={idx} value={plan.name}>{plan.name} ({plan.months} months)</option>
                  ))}
                </select>
                <button
                  className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                  onClick={handleActivatePlan}
                >
                  Activate Plan
                </button>
              </>
            )}
          </div>

          {/* Products */}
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
                setData={handleDesignMode}
                handleOpen={handleEditUrlModalOpen}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
