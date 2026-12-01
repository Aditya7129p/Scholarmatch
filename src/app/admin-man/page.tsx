import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import AdminApp from '@/components/admin/AdminApp';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Administration',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const authenticated = Boolean(verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value));
  return <AdminApp authenticated={authenticated} />;
}
