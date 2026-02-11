import { auth } from '@/auth';

// Server-side: get current user from session
export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user) return null;
  return {
    id: session.user.id as string,
    name: session.user.name || 'Unknown',
    email: session.user.email || '',
  };
}
