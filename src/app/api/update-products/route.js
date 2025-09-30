import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { id, tracking_id,product_name,quantity} = await request.json();
    // console.log(id,tracking_id);
    
    try {
      
        // Update the URL in the database
        const result = await db.execute('update product set tracking_id = ?,product_name =?,quantity = ? where id = ?', [
            tracking_id,
            product_name,
            quantity,
            id,
        ]);
        // console.log(result)
        // Return a success response
        return NextResponse.json({ message: 'product updated successfully', id });
    } catch (e) {
        // Return an error response
        return NextResponse.json({ error: 'Failed to update product', details: e.message }, { status: 500 });
    } finally{
       
    }
}
