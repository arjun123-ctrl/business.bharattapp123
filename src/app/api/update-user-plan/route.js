import db from '@/app/lib/db';
import redisClient from '@/app/lib/redis';
import { NextResponse } from 'next/server';

export async function PATCH(request) {
  try {
    const { user_id, pack_name } = await request.json();

    if (!user_id || !pack_name) {
      return NextResponse.json(
        { error: 'User ID and pack_name are required' },
        { status: 400 }
      );
    }

    const planDurations = {
      rise: 3,
      spark: 7,
      edge: 12,
    };

    const months = planDurations[pack_name.toLowerCase()];
    if (!months) {
      return NextResponse.json({ error: 'Invalid pack name' }, { status: 400 });
    }

    const now = new Date();
    const expirationDate = new Date(now.setMonth(now.getMonth() + months));
    const formattedDate = expirationDate.toISOString().split('T')[0]; // YYYY-MM-DD

    //  Update MySQL
    await db.execute(
      'UPDATE users_premium SET pack_name = ?, expiration_date = ? WHERE user_id = ?',
      [pack_name.toLowerCase(), formattedDate, user_id]
    );

    //  Sync Redis after DB update
    try {
      if (!redisClient.isOpen) await redisClient.connect();

      const [rows] = await db.execute(
        'SELECT product_list FROM users_premium WHERE user_id = ?',
        [user_id]
      );

      const productList = rows?.[0]?.product_list
        ? rows[0].product_list.split(',').map(Number)
        : [];

      const redisKey = `premium_users:${user_id}`;
      const redisData = {
        products: productList,
        plan: pack_name.toLowerCase(),
        expiry: formattedDate,
      };

      await redisClient.setEx(redisKey, 3600, JSON.stringify(redisData));
      console.log(" Redis cache updated:", redisKey);
    } catch (redisErr) {
      console.warn(" Redis update failed:", redisErr.message);
    }

    return NextResponse.json({
      message: 'Plan and expiration updated successfully',
    });
  } catch (error) {
    console.error('Error updating plan:', error.message);
    return NextResponse.json(
      { error: 'Failed to update plan', details: error.message },
      { status: 500 }
    );
  }
}
