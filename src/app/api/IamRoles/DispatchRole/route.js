import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const {name,email,password} = await request.json();
  
  try {
    
      // Update the URL in the database
      const result = await db.execute('Insert into  users (name,email,password,type) values(?,?,?,"dispatchTeam")', [
          name,
          email,
          password,
     
      ]);
      
      return NextResponse.json({ message: 'User Added successfully'});
  } catch (e) {
      // Return an error response
      console.log(e)
      return NextResponse.json({ error: 'Failed to create user', details: e.message }, { status: 500 });
  } finally{
     
  }
}
