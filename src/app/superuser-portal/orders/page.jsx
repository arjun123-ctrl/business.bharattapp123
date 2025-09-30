import axios from "axios";
import OrdersPage from "./OrdersPage";
import Custom404 from "@/app/service/page-not-found/page";
export const revalidate = 10;
export default async function OrdersServer() {
  try {
    const res = await axios.get(
      "https://www.business.bharattapp.com/api/superapi/get-order"
    );

    return <OrdersPage orders={res["data"]} />;
  } catch (e) {
    return <Custom404 />;
  }
}
