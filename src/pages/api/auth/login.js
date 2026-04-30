import { signToken } from '../../../lib/auth.js';

export const prerender = false;

export async function POST({ request, cookies }) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate admin credentials
    if (
      email === 'arao72679@gmail.com' &&
      password === 'Haider@123'
    ) {
      const token = await signToken({ email, role: 'admin' });

      cookies.set('admin_token', token, {
        path: '/',
        httpOnly: true,
        secure: import.meta.env.PROD,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24, // 1 day
      });

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid email or password' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (err) {
    console.error('Login error:', err);
    return new Response(JSON.stringify({ error: 'Server error during login' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
