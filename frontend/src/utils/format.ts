export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} ₫`;
}

export function formatWatts(watts?: number | string | null): string {
  if (watts === undefined || watts === null || watts === '') return '—';
  return `${watts}W`;
}

export function categoryLabel(category: string): string {
  switch (category) {
    case 'charger':
      return 'Sạc GaN';
    case 'cable':
      return 'Cáp sạc & Data';
    case 'powerbank':
      return 'Pin dự phòng';
    case 'hub':
      return 'Hub & Dock';
    case 'protection':
      return 'Bảo vệ & MagSafe';
    default:
      return category;
  }
}

export function compatibilityClasses(status?: 'full' | 'partial' | 'incompatible' | null): {
  badge: string;
  dot: string;
  border: string;
} {
  switch (status) {
    case 'full':
      return {
        badge:
          'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        dot: 'bg-emerald-500',
        border: 'border-emerald-500/35',
      };
    case 'partial':
      return {
        badge:
          'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
        dot: 'bg-amber-500',
        border: 'border-amber-500/35',
      };
    case 'incompatible':
      return {
        badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
        dot: 'bg-rose-500',
        border: 'border-rose-500/35',
      };
    default:
      return {
        badge:
          'bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/25',
        dot: 'bg-zinc-400',
        border: 'border-zinc-500/20',
      };
  }
}
