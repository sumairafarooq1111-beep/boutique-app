import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

// This fetches customers to display on the screen
export async function GET() {
  try {
    const customers = await sql`SELECT * FROM customers WHERE is_deleted = false ORDER BY id DESC`;
    return NextResponse.json(customers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

// This saves a new customer to the database
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, address } = body;
    
    const newCustomer = await sql`
      INSERT INTO customers (name, phone, email, address) 
      VALUES (${name}, ${phone}, ${email}, ${address}) 
      RETURNING *`;
      
    return NextResponse.json(newCustomer[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
// DELETE: Soft delete a customer (keeps history)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    // Instead of deleting, we just hide them
    await sql`UPDATE customers SET is_deleted = true WHERE id = ${id}`;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
// PUT: Update an existing customer
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, phone, email, address } = body;

    if (!id) {
      return NextResponse.json({ error: 'Customer ID required' }, { status: 400 });
    }

    const updatedCustomer = await sql`
      UPDATE customers 
      SET name = ${name}, phone = ${phone}, email = ${email}, address = ${address}
      WHERE id = ${id} 
      RETURNING *`;
      
    return NextResponse.json(updatedCustomer[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}