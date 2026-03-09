import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function KitchenLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {children}
    </div>
  );
}
