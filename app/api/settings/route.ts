import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { newPassword } = body;

    if (!newPassword || newPassword.length < 5) {
      return NextResponse.json({ error: 'Password must be at least 5 characters' }, { status: 400 });
    }

    await sql`UPDATE settings SET value = ${newPassword} WHERE key = 'admin_password'`;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update password' }, { status: 500 });
  }
}