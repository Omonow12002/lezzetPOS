'use client';

interface StatusBadgeProps {
  status: string;
  labels?: Record<string, string>;
}

const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-100 text-green-800',
  occupied: 'bg-red-100 text-red-800',
  reserved: 'bg-amber-100 text-amber-800',
  open: 'bg-blue-100 text-blue-800',
  sent_to_kitchen: 'bg-orange-100 text-orange-800',
  preparing: 'bg-yellow-100 text-yellow-800',
  ready: 'bg-green-100 text-green-800',
  served: 'bg-teal-100 text-teal-800',
  closed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
  pending: 'bg-slate-100 text-slate-800',
  cash: 'bg-green-100 text-green-800',
  card: 'bg-blue-100 text-blue-800',
};

const DEFAULT_LABELS: Record<string, string> = {
  available: 'Boş',
  occupied: 'Dolu',
  reserved: 'Rezerve',
  open: 'Açık',
  sent_to_kitchen: 'Mutfakta',
  preparing: 'Hazırlanıyor',
  ready: 'Hazır',
  served: 'Servis Edildi',
  closed: 'Kapatıldı',
  cancelled: 'İptal',
  pending: 'Beklemede',
  cash: 'Nakit',
  card: 'Kart',
};

export default function StatusBadge({ status, labels }: StatusBadgeProps) {
  const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
  const label = (labels || DEFAULT_LABELS)[status] || status;

  return (
    <span className={`pos-badge ${colorClass}`}>
      {label}
    </span>
  );
}
