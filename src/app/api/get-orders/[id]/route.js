// src/app/api/users/route.js
import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request, { params }) {
  const { id } = params; // Get order ID from the URL
  const { tracking_id,order_status,delivery_address } = await request.json(); // Parse incoming JSON

  try {
   
    
    // Update order status and tracking ID in the database
    const updateQuery = 'UPDATE orders SET order_status = ?, tracking_id = ?, delivery_address = ? WHERE id = ?';
    const [result] = await db.execute(updateQuery, [order_status, tracking_id,delivery_address, id]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Order updated successfully' });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  } 
}

export async function PUT(request, { params }) {
  const { id } = params; // Get order ID from the URL
  const { total_amount,pending_amount,paid_amount } = await request.json(); // Parse incoming JSON

  try {
   
    const updateQuery = 'UPDATE orders SET total_amount = ?, paid_amount = ?, pending_amount = ? WHERE id = ?';
    const [result] = await db.execute(updateQuery, [total_amount, paid_amount,pending_amount, id]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Order updated successfully' });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  } 
}