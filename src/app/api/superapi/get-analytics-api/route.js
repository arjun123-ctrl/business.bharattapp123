import db from '@/app/lib/db';
import { NextResponse } from 'next/server';
export async function POST(request) {
   
    try {
     
      let usersData = [];
      
      const [orderRows] = await db.execute('SELECT * FROM orders where is_deleted = 0   order by id desc');
      const [userRows] = await db.execute('SELECT * FROM users where is_deleted = 0 order by id desc');
      const [productRows] = await db.execute('SELECT * FROM product where is_deleted = 0 order by id desc');

  
      // Fetch URLs associated with each user
      usersData = {
        orders:orderRows,
        users:userRows,
        products:productRows
      }
  
      // Cache the result in Redis for future requests
  
  
      // console.log(usersData)
  
      return NextResponse.json(usersData);
    } catch (error) {
      console.log('Error fetching users:', error);
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
  }
  