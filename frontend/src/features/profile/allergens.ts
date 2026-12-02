/**
 * Arabic labels for the allergen words the backend stores (the intent agent saves English
 * family words: milk, egg, peanut, nut, wheat, gluten, soy, fish, shellfish, sesame).
 * Anything else is shown as written.
 */
const LABELS: Record<string, string> = {
  milk: 'اللبن ومنتجاته',
  dairy: 'منتجات الألبان',
  egg: 'البيض',
  eggs: 'البيض',
  peanut: 'الفول السوداني',
  peanuts: 'الفول السوداني',
  nut: 'المكسرات',
  nuts: 'المكسرات',
  wheat: 'القمح',
  gluten: 'الجلوتين',
  soy: 'الصويا',
  fish: 'السمك',
  shellfish: 'المأكولات البحرية',
  sesame: 'السمسم',
}

export function allergenLabel(word: string): string {
  return LABELS[word.trim().toLowerCase()] ?? word
}
