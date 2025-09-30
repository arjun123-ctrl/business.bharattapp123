"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "../components/loading";
import Custom404 from "../service/page-not-found/page";

export default function MasterRedirection({ searchParams }) {
  const { id } = searchParams;
  const router = useRouter();
  const [status, setStatus] = useState("loading");
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return setStatus("error");

      try {
        const res = await fetch("/api/getuuidinfo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: id }),
        });

        const result = await res.json();

        if (!res.ok || !result.success || !result.data) {
          setStatus("error");
          return;
        }

        const appData = result.data;
        setData(appData);

        if (!appData.redirect_url || appData.redirect_url.trim() === "") {
          setStatus("no-redirect-url");
          return;
        }

        const isGoogleApp = appData.app_name?.toLowerCase().includes("google");

        if (isGoogleApp) {
          const premiumRes = await fetch("/api/FecthPremiumUser", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: appData.user_id }),
          });

          const premiumResult = await premiumRes.json();

          if (premiumRes.ok && premiumResult.data) {
            const { product_list } = premiumResult.data;
            const isProductPremium =
              Array.isArray(product_list) &&
              product_list.includes(appData.product_id);

            if (isProductPremium) {
              router.push(
                `service/premium-review?id=${id}&uid=${appData.user_id}`
              );
              return;
            }
          }
        }

        window.location.href = appData.redirect_url;
      } catch (err) {
        console.error("Fetch error:", err);
        setStatus("error");
      }
    };

    fetchData();
  }, [id, router]);

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loading />
      </div>
    );
  }

  if (status === "no-redirect-url") {
    return <Custom404 />; 
  }

  if (status === "error") {
    return (
      <p className="text-center mt-10 text-red-600 font-bold">
        Invalid or missing data.
      </p>
    );
  }

  return null;
}
