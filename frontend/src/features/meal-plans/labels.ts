import type { MealPlanOut, MealType } from '@/types/api'

export const MEAL_TYPE_LABEL: Record<MealType, string> = {
  breakfast: 'فطار',
  lunch: 'غدا',
  dinner: 'عشا',
  meal: 'وجبة',
}

export const DAY_NAMES = [
  'السبت',
  'الأحد',
  'الاتنين',
  'التلات',
  'الأربع',
  'الخميس',
  'الجمعة',
] as const

export const BUDGET_STATUS: Record<
  NonNullable<MealPlanOut['budget_status']>,
  { label: string; tone: 'ok' | 'warn' | 'bad'; hint: string }
> = {
  within_budget: {
    label: 'ضمن الميزانية',
    tone: 'ok',
    hint: 'حتى الحد الأعلى للأسعار جوه ميزانيتك.',
  },
  might_exceed: {
    label: 'ممكن تعدّي',
    tone: 'warn',
    hint: 'الحد الأدنى جوه الميزانية، بس لو الأسعار عليت ممكن تعدّيها.',
  },
  over_budget: {
    label: 'أكتر من الميزانية',
    tone: 'bad',
    hint: 'مفيش خطة أرخص من كده بالشروط دي.',
  },
}

/** Shopping categories from the backend (services/shopping.py). */
export const SHOPPING_CATEGORY: Record<string, string> = {
  produce: 'خضار وفاكهة',
  meat_poultry: 'لحوم وفراخ',
  dairy_eggs: 'ألبان وبيض',
  grains_legumes: 'حبوب وبقوليات',
  bakery: 'مخبوزات',
  spices: 'توابل',
  oils_fats: 'زيوت وسمن',
  condiments_sweets: 'صلصات وحلويات',
  seafood: 'أسماك',
  other: 'حاجات تانية',
}
export const CATEGORY_ORDER = Object.keys(SHOPPING_CATEGORY)
