// File: src/app/api/get-product-info/route.js
import db from '@/app/lib/db';
// import redisClient from '@/app/lib/redis'; //  Redis logic commented
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { product_id } = await request.json();

    if (!product_id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // const cacheKey = `product_${product_id}`; //  Redis key

    // 1 Try to fetch from Redis
    /*
    const cachedProduct = await redisClient.get(cacheKey);
    if (cachedProduct) {
      return NextResponse.json({
        message: 'Product fetched from Redis cache',
        data: JSON.parse(cachedProduct),
      });
    }
    */

    //  Fallback to MySQL
    const [rows] = await db.execute(
      'SELECT * FROM product WHERE id = ?',
      [product_id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { message: 'No product found with given ID' },
        { status: 404 }
      );
    }

    const product = rows[0];

    //  Cache the product in Redis for 1 hour
    /*
    await redisClient.setEx(cacheKey, 3600, JSON.stringify(product));
    */

    return NextResponse.json({
      message: 'Product details fetched from MySQL',
      data: product,
    });
  } catch (error) {
    console.error('Error fetching product:', error.message);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
