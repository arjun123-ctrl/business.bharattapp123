import db from '@/app/lib/db';
import { NextResponse } from 'next/server';
export async function GET(request) {
   
    try {
     
      let usersData = [];
      
      const [urlRows] = await db.execute('SELECT * FROM urls where last_changed_by != "customer" order by id desc');

  
      // Fetch URLs associated with each user
      usersData = {
        urls:urlRows,
      }
  
      
      return NextResponse.json(usersData);
    } catch (error) {
      console.log('Error fetching urls:', error);
      return NextResponse.json({ error: 'Failed to fetch urls' }, { status: 500 });
    }
  }
  