/**
 * The backend's business notes are English sentences (services/business.py). Known ones are
 * shown in Arabic; a note we don't recognise is shown as sent rather than dropped.
 */
const EXACT: Record<string, string> = {
  'some meals have no selling price, so revenue covers the priced meals only':
    'فيه أطباق من غير سعر بيع، فالإيراد محسوب للأطباق المتسعّرة بس.',
  'profit and margin not given: the cost is incomplete, so they would be too high':
    'مش هنحسب الربح والهامش: التكلفة ناقصة، فالأرقام كانت هتطلع أعلى من الحقيقة.',
  "a dish's own profit and margin are before the extra expenses; the menu totals include them":
    'ربح وهامش كل طبق قبل المصاريف الإضافية، وإجمالي المنيو شاملها.',
  'some ingredients have no price; the totals cover the priced ones only':
    'فيه مكونات ملهاش سعر، فالإجمالي للمتسعّر بس.',
  'some ingredients have no price; cost covers the priced ones only':
    'فيه مكونات ملهاش سعر، فالتكلفة للمتسعّر بس.',
  'break-even needs every meal priced and every cost known':
    'نقطة التعادل محتاجة سعر بيع لكل الأطباق وتكلفة كاملة.',
  'each meal sells at or below its cost, so the fixed costs are never covered; raise the price or lower the cost':
    'الوجبة بتتباع بتكلفتها أو أقل، فالمصاريف الثابتة عمرها ما هتتغطى. زوّد السعر أو قلّل التكلفة.',
}

const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^quantity not available for: (.+)$/i, (m) => `الكمية مش محددة في الوصفة لـ: ${m[1]}`],
  [/^no servings/i, () => 'عدد أفراد الوصفة مش معروف، فمش هنقدر نحسب تكلفة الوجبة.'],
]

export function translateNote(note: string): string {
  const exact = EXACT[note.trim()]
  if (exact) return exact
  for (const [re, fn] of PATTERNS) {
    const m = note.trim().match(re)
    if (m) return fn(m)
  }
  return note
}
