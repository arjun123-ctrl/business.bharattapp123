import db from '@/app/lib/db';
import { NextResponse } from 'next/server';


export async function DELETE(request, { params }) {
  const {id} = params

  try{
    const res = await db.execute("update users set is_deleted = True where id = ?",[id])

  return NextResponse.json({message:"deleted"})
  }catch{
    return NextResponse.json({message:"error while deleting"})
  }
} 

export async function GET(request, { params }) {
    const { id } = params;
    try {
  
      let usersData = [];

        const [userRows] = await db.execute('SELECT * FROM users where id = ?',[id]);
        const [productRows]= await db.execute('SELECT * FROM product where user_id = ? order by date_created desc',[id]);
  
        // Fetch URLs associated with each user
          const [urlRows] = await db.execute('SELECT * FROM urls WHERE user_id = ?', [id]);
  
          usersData = {
            userRows,
            product:productRows,
            urls: urlRows,
          };

  
      return NextResponse.json(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
  }