import { NextResponse } from "next/server";
import db from "@/app/lib/db";

export async function POST(request) {
  try {
    // Get cookies from request
    const cookieStore = request.cookies;
    const operationId = cookieStore.get("operation_id")?.value;

    // If no user_id (operation_id) provided, return empty result
    if (!operationId) {
      return NextResponse.json(
        {
          success: true,
          payments: [], // No data if no user id
        },
        { status: 200 }
      );
    }

    // Fetch payments for the given user_id only
    const query = `
      SELECT * FROM payments
      ORDER BY created_at ASC
    `;
    const [rows] = await db.execute(query, [operationId]);

    return NextResponse.json(
      {
        success: true,
        payments: rows,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching payments:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch user payments",
      },
      { status: 500 }
    );
  }
}
