import db from '@/app/lib/db';
import redisClient from '@/app/lib/redis';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { urlData } = await request.json();

  try {
    const updatePromises = urlData.map(async (url) => {
      const trimmedRedirectUrl = url.redirect_url?.trim();
      const uuid = url.url;

      if (trimmedRedirectUrl && uuid) {
        //  Update MySQL
        try {
          await db.execute(
            'UPDATE urls SET redirect_url = ?, last_changed_by = "customer" WHERE url = ?',
            [trimmedRedirectUrl, uuid]
          );
        } catch (dbError) {
          console.error(` DB update failed for URL: ${uuid}`, dbError);
        }

        //  Update Redis for that UUID
        try {
          if (!redisClient.isOpen) await redisClient.connect();

          const redisKey = `urls:${url.user_id}`; // Redis stores all UUIDs under this key
          const cached = await redisClient.get(redisKey);

          if (cached) {
            const parsed = JSON.parse(cached);

            if (parsed[uuid]) {
              parsed[uuid].redirect_url = trimmedRedirectUrl;

              await redisClient.setEx(redisKey, 3600, JSON.stringify(parsed));
              console.log(` Redis updated for UUID: ${uuid}`);
            } else {
              console.warn(` UUID not found in Redis: ${uuid}`);
            }
          } else {
            console.warn(` No Redis entry found for key: ${redisKey}`);
          }
        } catch (redisError) {
          console.error(` Redis update failed for UUID: ${uuid}`, redisError);
        }
      }
    });

    await Promise.all(updatePromises);

    return NextResponse.json({ message: 'URL(s) updated successfully' });
  } catch (e) {
    console.error(' Unexpected error in POST /url update handler:', e);
    return NextResponse.json(
      { error: 'Failed to update URL(s)', details: e.message },
      { status: 500 }
    );
  }
}
