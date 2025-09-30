import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import db from '@/app/lib/db';

// Razorpay key check
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_SECRET) {
  throw new Error('Razorpay API keys missing');
}

// Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

// Convert to IST + format
function formatIST(timestamp) {
  if (!timestamp) return null;
  const istTime = new Date(timestamp * 1000 + 5.5 * 60 * 60 * 1000);
  return istTime.toISOString().slice(0, 19).replace('T', ' ');
}

export async function POST() {
  try {
    const [rows] = await db.execute('SELECT razorpay_order_id FROM payments');

    for (const row of rows) {
      const subscriptionId = row.razorpay_order_id;

      // Skip if not a valid subscription ID
      if (!subscriptionId || !subscriptionId.startsWith('sub_')) {
        continue;
      }

      try {
        const subscription = await razorpay.subscriptions.fetch(subscriptionId);

        const next_due_date = formatIST(subscription.current_end);
        const created_at = formatIST(subscription.created_at);
        const expiration_date = formatIST(subscription.end_at);
        const status = subscription.status; // 'active' or 'cancelled'

        await db.execute(
          `UPDATE payments
           SET next_due_date = ?, created_at = ?, expiration_date = ?, subscription_status = ?
           WHERE razorpay_order_id = ?`,
          [next_due_date, created_at, expiration_date, status, subscriptionId]
        );
      } catch (err) {
        // Log and skip invalid subscription IDs instead of crashing the API
        console.warn(`⚠ Skipping invalid subscription ID: ${subscriptionId}`, err?.error?.description || err.message);
      }
    }

    // Return fresh data
    const [payments] = await db.execute(
      'SELECT * FROM payments ORDER BY created_at DESC'
    );

    return NextResponse.json({ payments });
  } catch (error) {
    console.error('❌ Sync error:', error);
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
  }
}
