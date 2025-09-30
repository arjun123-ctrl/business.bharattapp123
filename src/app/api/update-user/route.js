import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { id,name, email,business_name } = await request.json();
    // console.log(id, name,email,business_name);
   
    try {
        // Update the URL in the database
       
        await db.execute('update users set name = ?, email = ?,business_name=? where id = ?', [
            name,
            email,
            business_name,
            id,
        ]);

        // Return a success response
        return NextResponse.json({ message: 'user updated successfully', id });
    } catch (e) {
        // Return an error response
        return NextResponse.json({ error: 'Failed to update user', details: e.message }, { status: 500 });
    }
}
