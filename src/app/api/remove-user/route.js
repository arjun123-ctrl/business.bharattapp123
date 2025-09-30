// /app/api/remove-user/route.js
import { NextResponse } from 'next/server';
import db from '@/app/lib/db';

export async function DELETE(req) {
  console.log("➡️ DELETE request received at /api/remove-user");

  const { searchParams } = new URL(req.url);
  const user_id = searchParams.get('user_id');

  console.log("🔍 Extracted user_id:", user_id);

  if (!user_id) {
    console.warn("⚠️ Missing user_id in request");
    return NextResponse.json({ error: 'Missing user_id' }, { status: 400 });
  }

  try {
    console.log(`🗑 Attempting to delete user ${user_id} from 'payments' table`);
    const deletePayments = await db.execute('DELETE FROM payments WHERE user_id = ?', [user_id]);
    console.log("✅ Deleted from payments:", deletePayments);

    console.log(`🗑 Attempting to delete user ${user_id} from 'users_premium' table`);
    const deletePremium = await db.execute('DELETE FROM users_premium WHERE user_id = ?', [user_id]);
    console.log("✅ Deleted from users_premium:", deletePremium);

    console.log(`🎉 User ${user_id} deleted successfully from both tables`);

    return NextResponse.json(
      { message: `User ${user_id} deleted successfully.` },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
          'Surrogate-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error("❌ DB Delete error:", err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
