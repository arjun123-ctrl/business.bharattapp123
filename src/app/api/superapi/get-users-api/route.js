import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    if (request.headers.get('x-internal-api') !== process.env.INTERNAL_API_KEY) {
      return NextResponse.json({ message: 'Forbidden',status:403 });
    }
    try {
      let usersData = [];
  
      // If not in cache, get all users from MySQL
      const [userRows] = await db.execute('SELECT * FROM users order by id desc');
  
      // Fetch URLs associated with each user
      usersData = await Promise.all(userRows.map(async (user) => {
        const [urlRows] = await db.execute('SELECT * FROM product WHERE user_id = ? order by id desc', [user.id]);
       
        return {
          ...user,
          urls: urlRows,
        };
      }));
      return NextResponse.json(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
  }

  export async function PUT(request) {
    const { id, name,business_name,email,password} = await request.json();
    
    try {
      
        // Update the URL in the database
        const result = await db.execute('update users set name = ?,email =?,business_name=?,password=? where id = ?', [
            name,
            email,
            business_name,
            password,
            id,
        ]);
        
        return NextResponse.json({ message: 'User updated successfully', id });
    } catch (e) {
        // Return an error response
        console.log(e)
        return NextResponse.json({ error: 'Failed to update user', details: e.message }, { status: 500 });
    } finally{
       
    }
}


export async function POST(request) {
  const {name,email,password} = await request.json();
  
  try {
    
      // Update the URL in the database
      const result = await db.execute('Insert into  users (name,email,password,type) values(?,?,?,"operations")', [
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