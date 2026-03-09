'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import type { StaffSession } from '@/types';
import { ROLE_LABELS } from '@/lib/utils';

export default function POSNavbar({ session }: { session: StaffSession }) {
  const pathname = usePathname();

  const navItems = [
    { href: '/pos', label: 'Masalar', icon: '▦' },
    ...(session.role === 'restoran_admin'
      ? [{ href: '/admin', label: 'Yönetim', icon: '⚙' }]
      : []),
    { href: '/kitchen', label: 'Mutfak', icon: '🍳' },
  ];

  return (
    <nav className="bg-white border-b border-pos-border px-4 py-2 flex items-center justify-between no-print">
      <div className="flex items-center gap-2">
        <Link href="/pos" className="text-pos-xl font-bold text-pos-primary mr-4">
          lezzetPOS
        </Link>
        <div className="flex gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`pos-btn text-pos-sm px-4 py-2 min-h-[40px] ${
                pathname === item.href || pathname.startsWith(item.href + '/')
                  ? 'bg-pos-primary text-white'
                  : 'bg-gray-100 text-pos-text hover:bg-gray-200'
              }`}
            >
              <span className="mr-1">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-pos-sm font-semibold">{session.name}</p>
          <p className="text-pos-xs text-pos-text-secondary">{ROLE_LABELS[session.role]}</p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="pos-btn-outline text-pos-sm px-3 py-2 min-h-[40px] text-pos-danger border-pos-danger"
          >
            Çıkış
          </button>
        </form>
      </div>
    </nav>
  );
}
