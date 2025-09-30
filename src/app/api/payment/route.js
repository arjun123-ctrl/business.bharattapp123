import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import db from '@/app/lib/db';

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

export async function POST(req) {
  console.log('➡️ [POST /api/payment] Request received');

  try {
    const body = await req.json();
    console.log('📦 Request body:', body);

    const { mode } = body;

    // Step 1: Create Subscription
    if (mode === 'subscription') {
      console.log('📍 Mode: subscription');
      const { plan_id } = body;

      if (!plan_id) {
        console.warn('❌ plan_id missing');
        return NextResponse.json({ error: 'Missing plan_id' }, { status: 400 });
      }

      console.log(`📤 Creating subscription with plan_id: ${plan_id}`);

      const subscription = await razorpayInstance.subscriptions.create({
        plan_id,
        total_count: 12,
        customer_notify: 1,
      });

      console.log('✅ Subscription created:', subscription);
      return NextResponse.json({ data: subscription }, { status: 200 });
    }

    // Step 2: Save Subscription directly after payment
    if (mode === 'save-subscription') {
      console.log('📍 Mode: save-subscription');

      const {
        razorpay_payment_id,
        razorpay_subscription_id,
        razorpay_signature,
        user_id,
        amount
      } = body;

      if (!razorpay_payment_id || !razorpay_subscription_id || !user_id) {
        console.warn('⚠️ Missing one or more required fields');
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      console.log('💳 Fetching subscription details from Razorpay...');
      const subscriptionDetails = await razorpayInstance.subscriptions.fetch(razorpay_subscription_id);

      const formatted_next_due = subscriptionDetails?.current_end
        ? new Date(subscriptionDetails.current_end * 1000).toISOString().slice(0, 19).replace('T', ' ')
        : null;

      const formatted_expiration = subscriptionDetails?.end_at
        ? new Date(subscriptionDetails.end_at * 1000).toISOString().slice(0, 19).replace('T', ' ')
        : null;

      const subscription_status = subscriptionDetails?.status || 'created';
      const created_at = new Date().toISOString().slice(0, 19).replace('T', ' ');

      console.log({
        next_due_date: formatted_next_due,
        expiration_date: formatted_expiration,
        subscription_status,
        created_at
      });

      // Check DB for existing subscription
      const [existing] = await db.execute(
        'SELECT id FROM payments WHERE razorpay_order_id = ?',
        [razorpay_subscription_id]
      );

      if (existing.length > 0) {
        console.log('✏️ Existing subscription found. Updating...');
        await db.execute(
          `UPDATE payments
           SET next_due_date = ?, expiration_date = ?, razorpay_payment_id = ?, razorpay_signature = ?, amount = ?, user_id = ?, subscription_status = ?
           WHERE razorpay_order_id = ?`,
          [
            formatted_next_due,
            formatted_expiration,
            razorpay_payment_id,
            razorpay_signature || '',
            amount || 0,
            user_id,
            subscription_status,
            razorpay_subscription_id,
          ]
        );
        console.log('✅ Subscription updated in DB');
      } else {
        console.log('🆕 No existing subscription. Inserting new record...');
        await db.execute(
          `INSERT INTO payments 
           (razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, user_id, created_at, next_due_date, expiration_date, subscription_status) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            razorpay_subscription_id,
            razorpay_payment_id,
            razorpay_signature || '',
            amount || 0,
            user_id,
            created_at,
            formatted_next_due,
            formatted_expiration,
            subscription_status
          ]
        );
        console.log('✅ Subscription inserted into DB');
      }

      return NextResponse.json({ message: 'Subscription saved/updated successfully' }, { status: 200 });
    }

    console.warn('❗ Invalid mode received:', mode);
    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });

  } catch (error) {
    console.error('💥 Payment API error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
