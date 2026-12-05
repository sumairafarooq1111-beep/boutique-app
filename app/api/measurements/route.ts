import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

// Fetch all measurements (joining with customer name)
export async function GET() {
  try {
    const measurements = await sql`
      SELECT measurements.*, customers.name as customer_name 
      FROM measurements 
      LEFT JOIN customers ON measurements.customer_id = customers.id
      ORDER BY measurements.id DESC
    `;
    return NextResponse.json(measurements);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch measurements' }, { status: 500 });
  }
}

// Add new measurements
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customer_id, chest, waist, hip, shoulder, sleeve_length, notes } = body;
    
    const newMeasurement = await sql`
      INSERT INTO measurements (customer_id, chest, waist, hip, shoulder, sleeve_length, notes) 
      VALUES (${customer_id}, ${chest}, ${waist}, ${hip}, ${shoulder}, ${sleeve_length}, ${notes}) 
      RETURNING *`;
      
    return NextResponse.json(newMeasurement[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create measurement' }, { status: 500 });
  }
}
// PUT: Update existing measurements
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, customer_id, chest, waist, hip, shoulder, sleeve_length, notes } = body;

    if (!id) {
      return NextResponse.json({ error: 'Measurement ID required' }, { status: 400 });
    }

    const updatedMeasurement = await sql`
      UPDATE measurements 
      SET customer_id = ${customer_id}, chest = ${chest}, waist = ${waist}, 
          hip = ${hip}, shoulder = ${shoulder}, sleeve_length = ${sleeve_length}, notes = ${notes}
      WHERE id = ${id} 
      RETURNING *`;
      
    return NextResponse.json(updatedMeasurement[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update measurements' }, { status: 500 });
  }
}