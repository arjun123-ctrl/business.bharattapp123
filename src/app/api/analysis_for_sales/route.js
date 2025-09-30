import axios from "axios";

export async function GET(req) {
  try {
    const shop = "bharattapp.com"; 
    const token = process.env.SHOPIFY_ACCESS_TOKEN;

    let orders = [];
    let totalPaidAmount = 0;
    let totalPartiallyPaidAmount = 0;

    let url = `https://${shop}/admin/api/2023-10/orders.json?status=any&limit=250`;

    while (url) {
      const response = await axios.get(url, {
        headers: {
          "X-Shopify-Access-Token": token,
          "Content-Type": "application/json",
        },
      });

      const fetchedOrders = response.data.orders.map((order) => {
        // ✅ Calculate partially paid amount
        let partiallyPaidAmount = null;
        if (order.financial_status === "partially_paid") {
          const total = parseFloat(order.total_price || 0);
          const outstanding =
            parseFloat(order.total_outstanding || 0) ||
            parseFloat(order.current_total_price_set?.shop_money?.amount || 0);
          partiallyPaidAmount = (total - outstanding).toFixed(2);

          // aggregate partially paid received
          totalPartiallyPaidAmount += parseFloat(partiallyPaidAmount);
        }

        // ✅ If fully paid, add to total paid amount
        if (order.financial_status === "paid") {
          totalPaidAmount += parseFloat(order.total_price || 0);
        }

        // ✅ Shopify total sale calculation
        const shippingTotal =
          order.shipping_lines?.reduce(
            (sum, s) => sum + parseFloat(s.price || 0),
            0
          ) || 0;

        const dutiesTotal = order.current_total_duties_set?.shop_money?.amount
          ? parseFloat(order.current_total_duties_set.shop_money.amount)
          : 0;

        const orderTotal =
          parseFloat(order.current_subtotal_price || 0) + // already includes discounts
          parseFloat(order.current_total_tax || 0) +
          shippingTotal +
          dutiesTotal;

        return {
          ...order,
          shopify_total: orderTotal,
          partially_paid_amount: partiallyPaidAmount,
          customer:
            order.customer?.default_address?.company ||
            order.customer?.first_name ||
            order.customer?.last_name ||
            "N/A",
        };
      });

      orders = [...orders, ...fetchedOrders];

      // Pagination
      const linkHeader = response.headers["link"];
      if (linkHeader && linkHeader.includes('rel="next"')) {
        const match = linkHeader.match(/<([^>]+)>; rel="next"/);
        url = match ? match[1] : null;
      } else {
        url = null;
      }
    }

    return new Response(
      JSON.stringify({
        orders,
        totals: {
          totalPaidAmount,
          totalPartiallyPaidAmount,
          totalOrders: orders.length,
        },
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Shopify API Error:", error.response?.data || error.message);
    return new Response(JSON.stringify({ error: "Failed to fetch orders" }), {
      status: 500,
    });
  }
}
