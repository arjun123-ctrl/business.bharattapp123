import db from '@/app/lib/db';

import { NextResponse } from 'next/server';

export async function GET() {
   
    try {
     
      let usersData = [];
    
      const [orderRows] = await db.execute('SELECT * FROM orders order by id desc');
  
    
      usersData = await Promise.all(orderRows.map(async (order) => {
        const [urlRows] = await db.execute('SELECT * FROM product WHERE order_id = ? order by date_created desc', [order.id]);
        const [userRows] = await db.execute('SELECT * FROM users WHERE id = ? order by date_created desc', [order.user_id]);
        return {
          ...order,
          users:userRows[0],
          urls: urlRows,
        };
      }));
  

      return NextResponse.json(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
  }