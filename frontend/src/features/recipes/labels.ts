import type { PriceLabel } from '@/types/api'

/** Backend price labels (price_range.LABELS, Arabic). */
export function priceLabelText(label: PriceLabel | null | undefined): string {
  switch (label) {
    case 'market':
      return 'سعر السوق'
    case 'approx':
      return 'سعر تقريبي'
    case 'rough':
      return 'سعر تقديري جداً'
    default:
      return 'سعر تقريبي'
  }
}

/** Egyptian recipe buckets (egypt_store) in Arabic; international categories stay as sent. */
const CATEGORIES: Record<string, string> = {
  chicken: 'فراخ',
  meat: 'لحوم',
  soups: 'شوربة',
  mahshi: 'محاشي',
  breakfast: 'فطار',
  street: 'أكل شارع',
  dessert: 'حلويات',
  seafood: 'أسماك',
  vegetables: 'خضار',
  pasta: 'مكرونة',
}

export function categoryLabel(category: string): string {
  return CATEGORIES[category.toLowerCase()] ?? category
}
