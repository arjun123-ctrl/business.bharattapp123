import { NextResponse } from 'next/server';
import db from '@/app/lib/db';

export async function POST(request) {
  try {
    // 1. Get cookies from request
    const cookieStore = request.cookies;
    const operationId = cookieStore.get("operation_id")?.value;

    // 2. If no operation_id → return empty result
    if (!operationId) {
      return NextResponse.json(
        { success: true, data: [] },
        { status: 200 }
      );
    }

    console.log('[POST /api/operation-created-plans] Request received for operation_id:', operationId);

    // 3. Fetch all premium users
    const [premiumRows] = await db.execute(`
      SELECT * FROM users_premium
    `);

    // 4. Fetch all paid user IDs
    const [paymentRows] = await db.execute(`
      SELECT DISTINCT user_id FROM payments
    `);

    const paidUserIds = new Set(paymentRows.map((p) => Number(p.user_id)));

    // 5. Filter unpaid users
    const unpaidUsers = premiumRows.filter(
      (user) => !paidUserIds.has(Number(user.user_id))
    );

    console.log('🚫 Unpaid user count:', unpaidUsers.length);

    // 6. Return JSON response
    return NextResponse.json(
      { success: true, data: unpaidUsers },
      { status: 200 }
    );

  } catch (error) {
    console.error('[POST /api/operation-created-plans] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
