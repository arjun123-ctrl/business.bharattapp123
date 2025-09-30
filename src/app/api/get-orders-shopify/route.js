import db from "@/app/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json(); // Shopify webhook payload

    // Basic fields
    const shopify_order_id = body.id;
    const customer_id = body.customer?.id || null;
    const order_name = body.name ? body.name.replace("#", "") : null;

    // Customer details
    const customer_name =
      (body.customer?.first_name || body.billing_address?.first_name || "") +
      " " +
      (body.customer?.last_name || body.billing_address?.last_name || "");
    const business_name =
      body.billing_address?.company ||
      body.shipping_address?.company ||
      null;
    const email =
      body.email || body.customer?.email || body.billing_address?.email || null;
    const phone =
      body.customer?.phone ||
      body.shipping_address?.phone ||
      body.billing_address?.phone ||
      null;

    // ✅ Product names (prefer name, fallback to title)
    const product_name = (body.line_items || [])
      .map((item) => item.name || item.title)
      .join(", ") || null;

    // Product image (first product only)
    const product_image_url = body.line_items?.[0]?.image || null;

    // Order financials
    const total_price = body.total_price || 0;
    const discount = body.total_discounts || 0;
    const quantity = (body.line_items || []).reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    const payment_status = body.financial_status || "pending";
    const partially_paid_amount =
      body.total_price_set?.shop_money?.amount || 0;
    const fulfillment_status = body.fulfillment_status || "pending";
    const order_status = "pending"; // default

    // Metadata
    const created_at = body.created_at
      ? new Date(body.created_at)
      : new Date();
    const tags = body.tags || null;
    const icon = null;
    const captured_by = null;

    // Shipping address fields
    const shipping = body.shipping_address || {};
    const shipping_name = shipping.name || null;
    const shipping_address1 = shipping.address1 || null;
    const shipping_address2 = shipping.address2 || null;
    const shipping_city = shipping.city || null;
    const shipping_zip = shipping.zip || null;
    const shipping_province = shipping.province || null;
    const shipping_country = shipping.country || null;
    const shipping_province_code = shipping.province_code || null;
    const shipping_country_code = shipping.country_code || null;
    const shipping_lat = shipping.latitude || null;
    const shipping_long = shipping.longitude || null;

    // ✅ SQL Insert with product_name fixed
    const INSERT = `
      INSERT INTO nextjsdb.orders_shopify
      (shopify_order_id, customer_id, order_name, customer_name, business_name, email, phone,
       product_name, product_image_url, total_price, discount, quantity,
       payment_status, partially_paid_amount, fulfillment_status, order_status,
       created_at, icon, tags,
       shipping_name, shipping_address1, shipping_address2, shipping_city, shipping_zip,
       shipping_province, shipping_country, shipping_province_code, shipping_country_code,
       shipping_lat, shipping_long, captured_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)
      ON DUPLICATE KEY UPDATE
        customer_id = VALUES(customer_id),
        customer_name = VALUES(customer_name),
        business_name = VALUES(business_name),
        email = VALUES(email),
        phone = VALUES(phone),
        product_name = VALUES(product_name),
        product_image_url = VALUES(product_image_url),
        total_price = VALUES(total_price),
        discount = VALUES(discount),
        quantity = VALUES(quantity),
        payment_status = VALUES(payment_status),
        partially_paid_amount = VALUES(partially_paid_amount),
        fulfillment_status = VALUES(fulfillment_status),
        tags = VALUES(tags),
        shipping_name = VALUES(shipping_name),
        shipping_address1 = VALUES(shipping_address1),
        shipping_address2 = VALUES(shipping_address2),
        shipping_city = VALUES(shipping_city),
        shipping_zip = VALUES(shipping_zip),
        shipping_province = VALUES(shipping_province),
        shipping_country = VALUES(shipping_country),
        shipping_province_code = VALUES(shipping_province_code),
        shipping_country_code = VALUES(shipping_country_code),
        shipping_lat = VALUES(shipping_lat),
        shipping_long = VALUES(shipping_long);
    `;

    const values = [
      shopify_order_id,
      customer_id,
      order_name,
      customer_name,
      business_name,
      email,
      phone,
      product_name,
      product_image_url,
      total_price,
      discount,
      quantity,
      payment_status,
      partially_paid_amount,
      fulfillment_status,
      order_status,
      created_at,
      icon,
      tags,
      shipping_name,
      shipping_address1,
      shipping_address2,
      shipping_city,
      shipping_zip,
      shipping_province,
      shipping_country,
      shipping_province_code,
      shipping_country_code,
      shipping_lat,
      shipping_long,
      captured_by,
    ];

    await db.execute(INSERT, values);

    return NextResponse.json({
      success: true,
      message: "✅ Shopify order saved successfully",
      order_id: shopify_order_id,
      customer_id,
      product_name,
    });
  } catch (error) {
    console.error("❌ Webhook insert error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
