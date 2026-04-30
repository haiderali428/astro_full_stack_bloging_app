import { verifyToken } from './lib/auth.js';

export const onRequest = async (context, next) => {
  const { request, url, cookies, redirect } = context;

  const isAdminRoute = url.pathname.startsWith('/admin');
  const isPostApiRoute = url.pathname.startsWith('/api/posts');
  const method = request.method;

  // Protect POST/PUT/DELETE on API, and all /admin pages
  const isProtectedApiAction = isPostApiRoute && ['POST', 'PUT', 'DELETE'].includes(method);

  if (isAdminRoute || isProtectedApiAction) {
    const tokenCookie = cookies.get('admin_token');
    let isAuthenticated = false;

    if (tokenCookie?.value) {
      const payload = await verifyToken(tokenCookie.value);
      if (payload && payload.role === 'admin') {
        isAuthenticated = true;
      }
    }

    if (!isAuthenticated) {
      if (isProtectedApiAction) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return redirect('/login');
    }
  }

  return next();
};
