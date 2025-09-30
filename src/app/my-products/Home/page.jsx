import { headers } from "next/headers";
import ProductsPage from "./MyProductList";


import axios from "axios";
import CustomerNavBar from "@/app/components/CustomerNavBar";

export const revalidate = 10;

export default async function Home(params) {
  const headersList = headers();
  const user_id = headersList.get("bharattapp_id");

  // console.log("User ID from headers:", user_id);

  const res = await axios.post("http://localhost:3000/api/user-api/get-products", {
    id: user_id,
  });

  const products = res.data.products;
  const urls = res.data.urls;

  return (
    <>
      <CustomerNavBar />

      <ProductsPage products={products} urls={urls} /> {/* pass props to ProductsPage */}
    
    </>
     
  );
}
