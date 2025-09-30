import db from '@/app/lib/db';
import redisClient from '@/app/lib/redis'; //  Redis import restored
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { id, redirect_url, app_name, uuid, operation_email } = await request.json();

    try {
        // Update the URL in the database
        await db.execute(
            'UPDATE urls SET redirect_url = ?, app_name = ?, last_changed_by = ? WHERE id = ?',
            [redirect_url, app_name, operation_email, id]
        );

        //  Update Redis using uuid
        if (redirect_url != null) {
            try {
                if (!redisClient.isOpen) await redisClient.connect();

                const redisData = {
                    app_name: app_name,
                    redirect_url: redirect_url,
                    user_id: null,         // optional: can be set if you also send `user_id` in the body
                    product_id: null,      // optional: same as above
                };

                await redisClient.set(`url:${uuid}`, JSON.stringify(redisData));
                console.log(`🔁 Redis cache updated for uuid: ${uuid}`);
            } catch (err) {
                console.warn(`⚠️ Redis update failed for uuid: ${uuid}`, err.message);
            }
        }

        return NextResponse.json({ message: 'url updated successfully', id });
    } catch (e) {
        return NextResponse.json({ error: 'Failed to update URL', details: e.message }, { status: 500 });
    }
}
