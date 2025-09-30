import db from '@/app/lib/db';
import { NextResponse } from 'next/server';


export async function DELETE(request, { params }) {
  const {id} = params

  try{
    const res = await db.execute("update orders set is_deleted = True where id = ?",[id])

  return NextResponse.json({message:"deleted"})
  }catch{
    return NextResponse.json({message:"error while deleting"})
  }
} 