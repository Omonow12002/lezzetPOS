import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) redirect('/login');
  if (session.role !== 'restoran_admin') redirect('/pos');

  return (
    <div className="min-h-screen bg-pos-bg flex">
      <AdminSidebar session={session} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
