// src/app/api/login/route.js
import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { email, password } = await request.json();

  try {
    // Email ke hisaab se user nikalna (kisi bhi type ka ho: operations, designTeam, printingTeam, dispatchTeam)
    const [userRows] = await db.execute(
      'SELECT * FROM users WHERE email = ? AND is_deleted = False',
      [email]
    );

    const data = userRows[0];

    if (data) {
      if (password === data.password) {
        return NextResponse.json({
          success: true,
          message: 'Login successful!',
          operation_id: data.id,
          operation_email: data.email,
          operation_name: data.name,
          operation_type: data.type,   // ✅ type frontend ko bhejna
        });
      } else {
        return NextResponse.json(
          { success: false, message: 'Invalid credentials' },
          { status: 401 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, message: 'Invalid Email' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: 'Server error', details: error.message },
      { status: 500 }
    );
  }
}
