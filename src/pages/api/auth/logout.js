export const prerender = false;

export async function POST({ cookies }) {
  // Clear the admin_token cookie
  cookies.delete('admin_token', { path: '/' });
  
  return new Response(JSON.stringify({ success: true, message: 'Logged out successfully' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
