import db from '@/app/lib/db';
import redisClient from '@/app/lib/redis';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { id } = await request.json();
  let products = [];
  let urls = [];

  let redisCount = 0;
  let redisKey = `urls:${id}`;

  try {
    // Fetch from MySQL
    [products] = await db.execute(
      'SELECT * FROM product WHERE user_id = ? AND is_deleted = FALSE',
      [id]
    );

    [urls] = await db.execute(
      'SELECT * FROM urls WHERE user_id = ? AND is_deleted = FALSE',
      [id]
    );

    return NextResponse.json({
      message: 'Products fetched successfully',
      products,
      urls,
    });
  } catch (e) {
    return NextResponse.json(
      { error: 'Failed to Fetch Products', details: e.message },
      { status: 500 }
    );
  } finally {
    try {
      if (!redisClient.isOpen) await redisClient.connect();

      //  Create a product_id → product_name map
      const productMap = {};
      products.forEach((p) => {
        productMap[p.id] = p.product_name;
      });

      const formattedUrls = {};
      urls.forEach((url) => {
        formattedUrls[url.url] = {
          app_name: url.app_name,
          redirect_url: url.redirect_url,
          user_id: url.user_id,
          product_id: url.product_id,
          product_name: productMap[url.product_id] || null, //  Add product_name
        };
      });

      redisCount = Object.keys(formattedUrls).length;

      await redisClient.setEx(redisKey, 3600, JSON.stringify(formattedUrls));

      console.log(` Redis updated with ${redisCount} URL(s) under key ${redisKey}`);
    } catch (err) {
      console.warn(" Redis caching failed:", err.message);
    }
  }
}
