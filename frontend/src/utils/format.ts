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
  ring: string;
} {
  switch (status) {
    case 'full':
      return {
        badge:
          'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-400/35',
        dot: 'bg-emerald-500',
        border: 'border-emerald-500/40',
        ring: 'ring-emerald-500/20',
      };
    case 'partial':
      return {
        badge:
          'bg-amber-500/14 text-amber-900 dark:text-amber-300 border-amber-600/35 dark:border-amber-400/35',
        dot: 'bg-amber-500',
        border: 'border-amber-500/40',
        ring: 'ring-amber-500/20',
      };
    case 'incompatible':
      return {
        badge:
          'bg-rose-500/12 text-rose-800 dark:text-rose-300 border-rose-600/35 dark:border-rose-400/35',
        dot: 'bg-rose-500',
        border: 'border-rose-500/40',
        ring: 'ring-rose-500/20',
      };
    default:
      return {
        badge:
          'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/25',
        dot: 'bg-zinc-400',
        border: 'border-zinc-500/25',
        ring: 'ring-zinc-500/15',
      };
  }
}
