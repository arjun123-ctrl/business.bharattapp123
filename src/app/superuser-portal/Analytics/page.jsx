import axios from "axios";
import AnalyticsPage from "./AnalyticsPage";
import { NextResponse } from "next/server";
import Custom404 from "@/app/service/page-not-found/page";
export const revalidate = 10;
export default async function AnalyticsServer() {
  try {
    const res = await axios.post(
      "https://business.bharattapp.com/api/superapi/get-analytics-api"
    );
    return <AnalyticsPage data={res["data"]} />;
  } catch (e) {
    return <Custom404 />;
  }
}
