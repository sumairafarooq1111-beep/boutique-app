import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('id');

    if (!customerId) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    // Fetch all orders for this customer
    const orders = await sql`
      SELECT * FROM orders 
      WHERE customer_id = ${customerId} 
      ORDER BY id DESC
    `;

    // Fetch measurements for this customer
    const measurements = await sql`
      SELECT * FROM measurements 
      WHERE customer_id = ${customerId} 
      LIMIT 1
    `;

    return NextResponse.json({ orders, measurements: measurements[0] || null });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}