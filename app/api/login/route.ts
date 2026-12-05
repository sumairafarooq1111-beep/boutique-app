import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // Check username from .env, but check password from DATABASE
    const dbSettings = await sql`SELECT value FROM settings WHERE key = 'admin_password'`;
    const currentPassword = dbSettings.length > 0 ? dbSettings[0].value : process.env.ADMIN_PASSWORD;

    if (username === process.env.ADMIN_USERNAME && password === currentPassword) {
      
      const cookieStore = await cookies();
      cookieStore.set('boutique_auth', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24, // 1 day
        path: '/',
      });
      
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}