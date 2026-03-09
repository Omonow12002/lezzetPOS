'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import type { StaffSession } from '@/types';

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/menu', label: 'Menü Yönetimi', icon: '🍽' },
  { href: '/admin/tables', label: 'Masa Yönetimi', icon: '▦' },
  { href: '/admin/staff', label: 'Personel', icon: '👥' },
  { href: '/admin/modifiers', label: 'Seçenekler', icon: '⚙' },
  { href: '/admin/reports', label: 'Raporlar', icon: '📈' },
  { href: '/admin/daily-closing', label: 'Gün Sonu', icon: '🔒' },
];

export default function AdminSidebar({ session }: { session: StaffSession }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-pos-border flex flex-col no-print">
      <div className="p-6 border-b border-pos-border">
        <Link href="/pos" className="text-pos-xl font-bold text-pos-primary">
          lezzetPOS
        </Link>
        <p className="text-pos-xs text-pos-text-secondary mt-1">Yönetim Paneli</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-pos-sm font-medium transition-all ${
              pathname === item.href
                ? 'bg-pos-primary text-white'
                : 'text-pos-text hover:bg-gray-100'
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-pos-border">
        <div className="mb-3 px-4">
          <p className="text-pos-sm font-semibold">{session.name}</p>
          <p className="text-pos-xs text-pos-text-secondary">Yönetici</p>
        </div>
        <div className="flex gap-2">
          <Link href="/pos" className="pos-btn-outline flex-1 text-pos-xs px-2 py-2 min-h-[36px]">
            POS
          </Link>
          <form action={logout} className="flex-1">
            <button type="submit" className="pos-btn-outline w-full text-pos-xs px-2 py-2 min-h-[36px] text-pos-danger border-pos-danger">
              Çıkış
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
