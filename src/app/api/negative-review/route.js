import db from '@/app/lib/db';
// import redisClient from '@/app/lib/redis'; //  Redis logic commented
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { formData, uid, product_id } = await request.json();

  try {
    const result = await db.execute(
      'INSERT INTO reviews (user_id, prod_id, name, contact_info, review_text) VALUES (?, ?, ?, ?, ?)',
      [uid, product_id, formData.name, formData.contact, formData.review]
    );

    //  Invalidate cache if needed
    // const cacheKey = `product_reviews_${product_id}`;
    // await redisClient.del(cacheKey); // Remove old cached reviews for this product

    return NextResponse.json({
      message: 'Review inserted successfully',
      id: result.insertId,
    });
  } catch (e) {
    console.error('Failed to insert review:', e);
    return NextResponse.json(
      { error: 'Failed to insert review', details: e.message },
      { status: 500 }
    );
  }
}
