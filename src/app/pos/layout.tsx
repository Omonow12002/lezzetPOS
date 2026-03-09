import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import POSNavbar from '@/components/pos/POSNavbar';

export default async function POSLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return (
    <div className="min-h-screen bg-pos-bg flex flex-col">
      <POSNavbar session={session} />
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
