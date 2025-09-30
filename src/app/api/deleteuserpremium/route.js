// app/api/remove-user/route.js
import { NextResponse } from 'next/server';
import db from '@/app/lib/db'; // Update this path if needed

export async function POST(request) {
  try {
    const body = await request.json();
    const { user_id } = body;

    if (!user_id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const result = await db.execute(
      'DELETE FROM users_premium WHERE user_id = ?',
      [user_id]
    );

    return NextResponse.json({ success: true, message: 'User deleted' });
  } catch (error) {
    console.error('❌ Error in remove-user API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
