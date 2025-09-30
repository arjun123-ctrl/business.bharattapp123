import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { user_id } = await request.json();

    if (!user_id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }


    const [rows] = await db.execute(
      'SELECT * FROM users_premium WHERE user_id = ?',
      [user_id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { message: 'No premium record found for this user' },
        { status: 404 }
      );
    }

    const userData = rows[0];
    userData.product_list = userData.product_list
      .split(',')
      .map((id) => parseInt(id.trim()));

    return NextResponse.json({
      message: 'Premium data fetched from MySQL',
      data: userData,
    });
  } catch (error) {
    console.error('Error fetching premium info:', error.message);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
