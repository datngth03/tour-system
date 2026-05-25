export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const TOUR_TYPES = ['FIT', 'GIT', 'MICE'] as const;

export const SERVICE_TYPES = [
  'Khách sạn',
  'Vận chuyển',
  'Ăn uống',
  'Hướng dẫn viên',
  'Vé tham quan',
  'Bảo hiểm',
  'Khác',
];
