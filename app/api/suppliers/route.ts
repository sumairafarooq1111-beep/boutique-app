import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    const suppliers = await sql`SELECT * FROM suppliers WHERE is_deleted = false ORDER BY name ASC`;
    return NextResponse.json(suppliers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, category, address, amount_payable, notes } = body;
    
    const newSupplier = await sql`
      INSERT INTO suppliers (name, phone, category, address, amount_payable, notes) 
      VALUES (${name}, ${phone}, ${category}, ${address}, ${amount_payable || 0}, ${notes}) 
      RETURNING *`;
      
    return NextResponse.json(newSupplier[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, phone, category, address, amount_payable, notes } = body;

    const updatedSupplier = await sql`
      UPDATE suppliers 
      SET name = ${name}, phone = ${phone}, category = ${category}, 
          address = ${address}, amount_payable = ${amount_payable}, notes = ${notes}
      WHERE id = ${id} 
      RETURNING *`;
      
    return NextResponse.json(updatedSupplier[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await sql`UPDATE suppliers SET is_deleted = true WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete supplier' }, { status: 500 });
  }
}