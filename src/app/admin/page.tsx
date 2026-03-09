import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/admin/AdminDashboard';

export default async function AdminPage() {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return <AdminDashboard restaurantId={session.restaurant_id} />;
}
