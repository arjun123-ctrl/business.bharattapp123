import db from '@/app/lib/db';

import { NextResponse } from 'next/server';

export async function POST(request){

    const {email} = await request.json()
   
    try {
        
        
        // Update order status and tracking ID in the database
        const checkQuery = 'Select * from users WHERE email = ?';
        const [result] = await db.execute(checkQuery, [email]);
        // console.log(result)
        if (result.length>0)
            return NextResponse.json({ message: 'user already exist',userid:result[0].id,business_name:result[0].business_name,name:result[0].name });
        else
            return NextResponse.json({message:"user does not exist"})
      } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
      }
}