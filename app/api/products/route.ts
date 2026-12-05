import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

// Fetch all products (hiding deleted ones)
export async function GET() {
  try {
    const products = await sql`SELECT * FROM products WHERE is_deleted = false ORDER BY id DESC`;
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

// Add a new product
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, price, stock_quantity } = body;
    
    const newProduct = await sql`
      INSERT INTO products (name, category, price, stock_quantity) 
      VALUES (${name}, ${category}, ${price}, ${stock_quantity}) 
      RETURNING *`;
      
    return NextResponse.json(newProduct[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
// DELETE: Soft delete a product (keeps history)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    // Instead of deleting, we just hide them
    await sql`UPDATE products SET is_deleted = true WHERE id = ${id}`;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
// PUT: Restock a product (add to existing stock)
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, additionalStock } = body;

    if (!id || !additionalStock) {
      return NextResponse.json({ error: 'ID and stock amount required' }, { status: 400 });
    }

    const updatedProduct = await sql`
      UPDATE products 
      SET stock_quantity = stock_quantity + ${additionalStock} 
      WHERE id = ${id} 
      RETURNING *`;
      
    return NextResponse.json(updatedProduct[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to restock product' }, { status: 500 });
  }
}