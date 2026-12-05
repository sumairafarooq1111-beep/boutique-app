import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    const expenses = await sql`SELECT * FROM expenses ORDER BY expense_date DESC, id DESC`;
    return NextResponse.json(expenses);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, category, amount, expense_date, notes } = body;
    
    const newExpense = await sql`
      INSERT INTO expenses (title, category, amount, expense_date, notes) 
      VALUES (${title}, ${category}, ${amount}, ${expense_date || new Date().toISOString().split('T')[0]}, ${notes}) 
      RETURNING *`;
      
    return NextResponse.json(newExpense[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await sql`DELETE FROM expenses WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete expense' }, { status: 500 });
  }
}
// PUT: Update an existing expense
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, category, amount, expense_date, notes } = body;

    if (!id) {
      return NextResponse.json({ error: 'Expense ID required' }, { status: 400 });
    }

    const updatedExpense = await sql`
      UPDATE expenses 
      SET title = ${title}, category = ${category}, amount = ${amount}, expense_date = ${expense_date}, notes = ${notes}
      WHERE id = ${id} 
      RETURNING *`;
      
    return NextResponse.json(updatedExpense[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update expense' }, { status: 500 });
  }
}