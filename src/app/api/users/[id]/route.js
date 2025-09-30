// src/app/api/users/route.js
import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    const { id } = params;
    try {
  
      let usersData = [];

        const [userRows] = await db.execute('SELECT * FROM users where id = ? and is_deleted = False',[id]);
        const [productRows]= await db.execute('SELECT * FROM product where user_id = ? and is_deleted = False order by date_created desc',[id]);
  
        // Fetch URLs associated with each user
          const [urlRows] = await db.execute('SELECT * FROM urls WHERE user_id = ? and is_deleted = False', [id]);
          const { password, ...userWithoutPassword } = userRows[0];
          
          usersData = {
            userRows:[userWithoutPassword],
            product:productRows,
            urls: urlRows,
          };

  
      return NextResponse.json(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
  }