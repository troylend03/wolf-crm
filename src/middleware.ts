import { auth } from '@/auth';

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  // Public routes that don't need auth
  const isPublicRoute =
    nextUrl.pathname.startsWith('/login') ||
    nextUrl.pathname.startsWith('/intake') ||
    nextUrl.pathname.startsWith('/api/auth') ||
    nextUrl.pathname.startsWith('/_next') ||
    nextUrl.pathname.includes('.');

  if (isPublicRoute) return;

  // Redirect unauthenticated users to login
  if (!isLoggedIn) {
    return Response.redirect(new URL('/login', nextUrl));
  }
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
