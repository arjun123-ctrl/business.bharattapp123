// src/app/api/UpdateProductName/[product_id]/route.js
import db from '@/app/lib/db';

export async function POST(request, { params }) {
  const { product_id } = params;
  const { nickname } = await request.json();

  if (!product_id || typeof nickname !== 'string' || nickname.trim() === '') {
    return new Response(JSON.stringify({ message: 'Invalid input' }), {
      status: 400,
    });
  }

  try {
    const [rows] = await db.execute(
      'SELECT id FROM product WHERE id = ?',
      [product_id]
    );

    if (rows.length === 0) {
      return new Response(JSON.stringify({ message: 'Product not found' }), {
        status: 404,
      });
    }

    const [result] = await db.execute(
      'UPDATE product SET nick_name = ? WHERE id = ?',
      [nickname.trim(), product_id]
    );

    if (result.affectedRows === 0) {
      return new Response(JSON.stringify({ message: 'Nickname update failed' }), {
        status: 400,
      });
    }

    return new Response(JSON.stringify({ message: 'Nickname updated successfully' }), {
      status: 200,
    });
  } catch (error) {
    console.error('Error updating nickname:', error);
    return new Response(JSON.stringify({ message: 'Failed to update nickname' }), {
      status: 500,
    });
  }
}
