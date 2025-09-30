import { NextResponse } from 'next/server';
import db from '@/app/lib/db';
import redisClient from '../../lib/redis'; //  Redis imported

export async function POST(request) {
  try {
    const { user_id, product_id } = await request.json();

    if (!user_id || !product_id) {
      return NextResponse.json(
        { success: false, message: 'Invalid input' },
        { status: 400 }
      );
    }

    const [rows] = await db.execute(
      'SELECT product_list, pack_name, expiration_date FROM users_premium WHERE user_id = ?',
      [user_id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    let productList = rows[0].product_list
      ? rows[0].product_list.split(',').map(Number)
      : [];

    if (!productList.includes(product_id)) {
      return NextResponse.json(
        { success: false, message: 'Product not in premium list' },
        { status: 409 }
      );
    }

    const updatedList = productList.filter(id => id !== product_id).join(',');

    const [result] = await db.execute(
      'UPDATE users_premium SET product_list = ? WHERE user_id = ?',
      [updatedList, user_id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Failed to update product list' },
        { status: 400 }
      );
    }

    //  Update Redis after DB success
    try {
      if (!redisClient.isOpen) await redisClient.connect();

      const updatedRedis = {
        products: updatedList ? updatedList.split(',').map(Number) : [],
        plan: rows[0].pack_name || null,
        expiry: rows[0].expiration_date || null,
      };

      const cacheKey = `premium_users:${user_id}`;
      await redisClient.setEx(cacheKey, 3600, JSON.stringify(updatedRedis));
      console.log("Redis product removed and cache updated:", cacheKey);
    } catch (err) {
      console.warn(" Redis update failed:", err.message);
    }

    return NextResponse.json({ success: true, product_list: updatedList });
  } catch (error) {
    console.error('DB Error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}