import db from '@/app/lib/db';
// import redisClient from '@/app/lib/redis'; // 🔒 Redis import commented
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { message: "Missing 'url' in request body" },
        { status: 400 }
      );
    }

    // const cacheKey = `url_details_${url}`;

    // Check Redis first
    /*
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        message: "Record found (from Redis)",
        data: JSON.parse(cached)
      });
    }
    */

    //  If not cached, query MySQL
    const [rows] = await db.execute("SELECT * FROM urls WHERE url = ?", [url]);

    if (rows.length === 0) {
      return NextResponse.json({ message: "No record found" }, { status: 404 });
    }

    const result = rows[0];

    //  Store in Redis for 1 hour
    /*
    await redisClient.setEx(cacheKey, 3600, JSON.stringify(result));
    */

    return NextResponse.json({
      message: "Record found (from DB)",
      data: result
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { message: "Internal server error", error: error.message },
      { status: 500 }
    );
  }
}
