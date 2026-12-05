import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    const assets = await sql`SELECT * FROM assets WHERE is_deleted = false ORDER BY id DESC`;
    return NextResponse.json(assets);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch assets' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, purchase_date, cost, status, notes } = body;
    
    const newAsset = await sql`
      INSERT INTO assets (name, category, purchase_date, cost, status, notes) 
      VALUES (${name}, ${category}, ${purchase_date || null}, ${cost || null}, ${status}, ${notes}) 
      RETURNING *`;
      
    return NextResponse.json(newAsset[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create asset' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await sql`UPDATE assets SET is_deleted = true WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete asset' }, { status: 500 });
  }
}