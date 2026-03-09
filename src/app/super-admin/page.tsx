import { getSuperAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SuperAdminDashboard from '@/components/super-admin/SuperAdminDashboard';

export default async function SuperAdminPage() {
  const session = await getSuperAdminSession();
  if (!session) redirect('/super-admin/login');

  return <SuperAdminDashboard />;
}
