import { getSuperAdminSession } from '@/lib/auth';

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSuperAdminSession();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {session && (
        <nav className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="/super-admin" className="text-xl font-bold text-blue-400">
              lezzetPOS Super Admin
            </a>
            <a href="/super-admin" className="text-sm text-gray-300 hover:text-white">
              Dashboard
            </a>
            <a href="/super-admin/restaurants" className="text-sm text-gray-300 hover:text-white">
              Restoranlar
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">{session.name}</span>
            <form action={async () => {
              'use server';
              const { destroySuperAdminSession } = await import('@/lib/auth');
              const { redirect } = await import('next/navigation');
              await destroySuperAdminSession();
              redirect('/super-admin/login');
            }}>
              <button type="submit" className="text-sm text-gray-400 hover:text-white">
                Çıkış
              </button>
            </form>
          </div>
        </nav>
      )}
      <main>{children}</main>
    </div>
  );
}
