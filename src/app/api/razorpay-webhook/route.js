// File: /api/razorpay-webhook/route.js
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import db from '@/app/lib/db';
import redisClient from '@/app/lib/redis';

export async function POST(req) {
  const body = await req.text();
  const signature = req.headers.get('x-razorpay-signature');

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest('hex');

  if (signature !== expectedSignature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const event = JSON.parse(body);

  if (event.event === 'subscription.expired') {
    const subscription_id = event.payload.subscription.entity.id;

    //  Get user_id from payments
    const [rows] = await db.execute(
      'SELECT user_id FROM payments WHERE razorpay_order_id = ?',
      [subscription_id]
    );

    if (rows.length > 0) {
      const user_id = rows[0].user_id;

      //  Delete from payments
      await db.execute('DELETE FROM payments WHERE razorpay_order_id = ?', [subscription_id]);

      //  Delete from users_premium
      await db.execute('DELETE FROM users_premium WHERE user_id = ?', [user_id]);

      // 🧹 Delete from Redis
      try {
        if (!redisClient.isOpen) await redisClient.connect();
        const redisKey = `premium_users:${user_id}`;
        await redisClient.del(redisKey);
        console.log(` Deleted Redis key: ${redisKey}`);
      } catch (err) {
        console.warn(' Redis deletion failed:', err.message);
      }

      console.log(` Subscription expired. Deleted user ${user_id} from payments, premium list & Redis.`);
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
