import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

// Fetch all orders (and the customer name for each order)
export async function GET() {
  try {
        const orders = await sql`
      SELECT orders.*, customers.name as customer_name, customers.phone as customer_phone 
      FROM orders 
      LEFT JOIN customers ON orders.customer_id = customers.id
      ORDER BY orders.id DESC
    `;
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// Create a new order
export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Add assigned_tailor here
    // Inside POST:
const { customer_id, order_type, total_amount, paid_amount, delivery_date, notes, assigned_tailor, image_url } = body;

const newOrder = await sql`
  INSERT INTO orders (customer_id, order_type, total_amount, paid_amount, delivery_date, notes, assigned_tailor, image_url) 
  VALUES (${customer_id}, ${order_type}, ${total_amount}, ${paid_amount}, ${delivery_date || null}, ${notes}, ${assigned_tailor || null}, ${image_url || null}) 
  RETURNING *`;
      
    if (order_type === 'Product' && notes) {
      await sql`UPDATE products SET stock_quantity = stock_quantity - 1 WHERE name = ${notes} AND stock_quantity > 0`;
    }
      
    return NextResponse.json(newOrder[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
// DELETE: Delete an order
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await sql`DELETE FROM orders WHERE id = ${id}`;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
  }
}
// PUT: Update an existing order
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    // Inside PUT:
const { id, customer_id, order_type, total_amount, paid_amount, delivery_date, notes, status, assigned_tailor, image_url } = body;

const updatedOrder = await sql`
  UPDATE orders 
  SET customer_id = ${customer_id}, order_type = ${order_type}, total_amount = ${total_amount}, 
      paid_amount = ${paid_amount}, delivery_date = ${delivery_date || null}, 
      notes = ${notes}, status = ${status}, assigned_tailor = ${assigned_tailor || null},
      image_url = ${image_url || null}
  WHERE id = ${id} 
  RETURNING *`;
      
    return NextResponse.json(updatedOrder[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}