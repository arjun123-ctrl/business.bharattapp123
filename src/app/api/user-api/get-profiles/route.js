import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { uid,pid} = await request.json();
    try {
        // Update the URL in the database
        const [profile] = await db.execute('select * from business_profile where user_id = ? and product_id = ?', [
            uid,
            pid
        ]);
    
        
        // Return a success response
        return NextResponse.json({ message: 'profile fetched successfully',profile:profile});
    } catch (e) {
        // Return an error response
        return NextResponse.json({ error: 'Failed to Fetch Profiles', details: e.message }, { status: 500 });
    }
}
