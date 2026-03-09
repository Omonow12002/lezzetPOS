import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number, currency: string = 'TL'): string {
  return `${amount.toFixed(2)} ${currency}`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(date: string | Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

export function generateTempId(): string {
  return `tmp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  open: 'Açık',
  sent_to_kitchen: 'Mutfağa Gönderildi',
  preparing: 'Hazırlanıyor',
  ready: 'Hazır',
  served: 'Servis Edildi',
  closed: 'Kapatıldı',
  cancelled: 'İptal',
};

export const ORDER_ITEM_STATUS_LABELS: Record<string, string> = {
  pending: 'Beklemede',
  sent_to_kitchen: 'Mutfağa Gönderildi',
  preparing: 'Hazırlanıyor',
  ready: 'Hazır',
  served: 'Servis Edildi',
  cancelled: 'İptal',
};

export const TABLE_STATUS_LABELS: Record<string, string> = {
  available: 'Boş',
  occupied: 'Dolu',
  reserved: 'Rezerve',
};

export const ROLE_LABELS: Record<string, string> = {
  garson: 'Garson',
  mutfak: 'Mutfak',
  restoran_admin: 'Restoran Yöneticisi',
};

export const SPICE_LABELS: Record<string, string> = {
  none: 'Acısız',
  mild: 'Az Acı',
  medium: 'Orta Acı',
  hot: 'Acılı',
  very_hot: 'Çok Acılı',
};
