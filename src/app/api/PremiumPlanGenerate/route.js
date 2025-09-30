import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { user_id, pack_name, months } = await request.json();

    if (!user_id || !pack_name || !months) {
      return NextResponse.json(
        { error: 'User ID, pack name, and duration are required' },
        { status: 400 }
      );
    }

    // Calculate expiration date
    const now = new Date();
    const expirationDate = new Date(now.setMonth(now.getMonth() + parseInt(months)));

    // ✅ Upsert into users_premium (will overwrite existing row if user_id exists)
    await db.execute(
      `REPLACE INTO users_premium (user_id, pack_name, product_list, expiration_date)
       VALUES (?, ?, ?, ?)`,
      [
        user_id,
        pack_name,
        '', // or you can use default product list string
        expirationDate.toISOString().split('T')[0],
      ]
    );

    return NextResponse.json({ message: 'Plan added/updated successfully' });
  } catch (error) {
    console.error('Insert plan error:', error);
    return NextResponse.json(
      { error: 'Failed to add/update plan', details: error.message },
      { status: 500 }
    );
  }
}
