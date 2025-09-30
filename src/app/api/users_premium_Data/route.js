import db from '@/app/lib/db';
// import redisClient from '@/app/lib/redis'; // Redis disabled
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { id } = await request.json();

  if (!id) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  let userDetails;

  try {
    const [rows] = await db.execute(
      'SELECT * FROM users_premium WHERE user_id = ?',
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'No user found with this ID' }, { status: 404 });
    }

    userDetails = rows[0];

    return NextResponse.json({
      message: 'User details fetched successfully',
      userDetails
    });

  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch data', details: e.message }, { status: 500 });
  } finally {
    try {
      /*
      // Redis caching disabled
      if (!redisClient.isOpen) await redisClient.connect();

      if (userDetails) {
        const productList = (userDetails.product_list || "")
          .split(',')
          .map(p => parseInt(p.trim(), 10))
          .filter(p => !isNaN(p));

        const premiumData = {
          products: productList,
          plan: userDetails.pack_name || null,
          expiry: userDetails.expiration_date || null,
        };

        const redisKey = `premium_users:${id}`;
        await redisClient.setEx(redisKey, 3600, JSON.stringify(premiumData)); // 1 hour expiry
      }
      */
    } catch (redisErr) {
      console.warn("⚠️ Redis caching failed:", redisErr.message);
    }
  }
}
