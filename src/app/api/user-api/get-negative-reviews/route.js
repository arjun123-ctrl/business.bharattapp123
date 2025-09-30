import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { id} = await request.json();
    try {
        // Update the URL in the database
        const [reviews] = await db.execute('select * from reviews where user_id = ?', [
            id,
        ]);
        
        
        // Return a success response
        return NextResponse.json({ message: 'reviews fetched successfully',reviews:reviews});
    } catch (e) {
        // Return an error response
        return NextResponse.json({ error: 'Failed to Fetch reviews', details: e.message }, { status: 500 });
    } finally {
        
    }
}
