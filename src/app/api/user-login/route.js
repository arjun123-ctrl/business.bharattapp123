// src/app/api/login/route.js
import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    
  const { email, password } = await request.json();
  const [userRows] = await db.execute('SELECT * FROM users where email = ?',[email]);
  const data = userRows[0];


  // Check if email and password match the stored credentials

  if(data){
    if (password === data.password) {
        return NextResponse.json({ success: true, message: 'Login successful!',user_id:data.id,user_email:data.email,user_name:data.name});
      } else {
        return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 });
      }
  }else{
    return NextResponse.json({ success: false, message: 'Invalid Email' }, { status: 401 });
  }

}
