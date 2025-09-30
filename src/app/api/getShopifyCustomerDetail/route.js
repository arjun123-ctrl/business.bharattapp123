import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Customer ID is required" },
        { status: 400 }
      );
    }

    const shopifyStore = "bharattapp.com"; // or your .myshopify.com domain
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;
    const apiVersion = "2024-10";

    // fetch customer from Shopify
    const response = await fetch(
      `https://${shopifyStore}/admin/api/${apiVersion}/customers/${id}.json`,
      {
        headers: {
          "X-Shopify-Access-Token": accessToken,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Shopify API error: ${response.status} - ${text}`);
    }

    const data = await response.json();

    // clean response
    const customer = data.customer
      ? {
          id: data.customer.id,
          name: `${data.customer.first_name || ""} ${
            data.customer.last_name || ""
          }`.trim(),
          email: data.customer.email,
          phone:
            data.customer.phone ||
            data.customer.default_address?.phone ||
            null,
          total_spent: data.customer.total_spent,
          orders_count: data.customer.orders_count,
          state: data.customer.state,
          address: data.customer.default_address || null,
        }
      : null;

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(customer);
  } catch (error) {
    console.error("❌ Error fetching customer:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch customer", details: error.message },
      { status: 500 }
    );
  }
}
