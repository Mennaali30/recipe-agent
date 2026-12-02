import type { Nutrition, PriceLabel } from '@/types/api'

/** Mock recipe store, shaped like egypt_store entries + a few international (Food.com) ones. */
export interface MockIngredient {
  name: string
  /** words that match it (Arabic + English), like egypt_store ingredient keys */
  keys: string[]
  amount: string
  cost: number | null
  /** salt, oil, water...: never reported as have / missing (backend PANTRY_KEYS) */
  pantry?: boolean
}

export interface MockRecipe {
  recipe_id: string | number
  name: string
  name_en: string
  category: string
  total_minutes: number
  servings: number
  nutrition: Nutrition
  ingredients: MockIngredient[]
  steps: string[]
  cost: { low: number; high: number; label: PriceLabel; unpriced: string[] } | null
  /** allergen families (milk, egg, peanut, nut, wheat, fish, shellfish, sesame, soy) */
  families: string[]
}

const n = (
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
  sugar: number,
): Nutrition => ({
  calories,
  protein_g: protein,
  carbs_g: carbs,
  fat_g: fat,
  sugar_g: sugar,
})
const ing = (
  name: string,
  keys: string[],
  amount: string,
  cost: number | null,
  pantry = false,
): MockIngredient => ({
  name,
  keys: [name, ...keys],
  amount,
  cost,
  pantry,
})
const OIL = ing('زيت', ['oil'], '3 معالق', 4, true)
const SALT = ing('ملح', ['salt'], 'رشة', null, true)

export const MOCK_RECIPES: MockRecipe[] = [
  {
    recipe_id: 'egy:koshari-001',
    name: 'كشري مصري',
    name_en: 'Egyptian Koshari',
    category: 'street',
    total_minutes: 60,
    servings: 4,
    nutrition: n(520, 16, 92, 9, 6),
    families: ['wheat'],
    ingredients: [
      ing('رز', ['أرز', 'rice'], '1 كوباية', 9),
      ing('عدس بجبة', ['عدس', 'lentils'], 'نص كوباية', 12),
      ing('مكرونة', ['pasta', 'macaroni'], '250 جم', 10),
      ing('بصل', ['onion'], '3 حبات', 8),
      ing('صلصة طماطم', ['صلصة', 'tomato sauce'], '1 كوباية', 9),
      ing('حمص', ['chickpeas'], 'نص كوباية', 7),
      ing('ثوم', ['garlic'], '4 فصوص', 3),
      ing('خل', ['vinegar'], '2 معلقة', 2),
      OIL,
      SALT,
    ],
    steps: [
      'اسلق العدس 20 دقيقة وصفّيه.',
      'حمّر البصل شرايح في الزيت لحد ما يدهب، وشيله على ورق.',
      'اطبخ الرز مع العدس في زيت البصل وضيف مية وملح.',
      'اسلق المكرونة في مية بملح.',
      'اعمل الصلصة: ثوم مفروم يتشوّح، وبعدين الصلصة والخل والكمون.',
      'قدّم الرز والعدس والمكرونة، وفوقهم الصلصة والحمص والبصل.',
    ],
    cost: { low: 55, high: 70, label: 'market', unpriced: [] },
  },
  {
    recipe_id: 'egy:molokhia-012',
    name: 'ملوخية بالفراخ',
    name_en: 'Molokhia with Chicken',
    category: 'chicken',
    total_minutes: 75,
    servings: 4,
    nutrition: n(430, 34, 18, 24, 3),
    families: ['milk'],
    ingredients: [
      ing('فراخ', ['فرخة', 'chicken'], '1 فرخة', 160),
      ing('ملوخية خضرا', ['ملوخية', 'molokhia'], '500 جم', 25),
      ing('ثوم', ['garlic'], '6 فصوص', 4),
      ing('كزبرة ناشفة', ['كزبرة', 'coriander'], '1 معلقة', 2),
      ing('سمنة بلدي', ['سمنة', 'ghee'], '2 معلقة', 12),
      ing('رز', ['أرز', 'rice'], '2 كوباية', 18),
      SALT,
    ],
    steps: [
      'اسلق الفراخ بالبصل وورق اللورا، واحتفظ بالشوربة.',
      'حمّر الفراخ في الفرن لحد ما تحمر.',
      'غلّي الشوربة وضيف الملوخية وقلّب من غير غطا.',
      'اعمل التقلية: ثوم وكزبرة في السمنة لحد ما يدهبوا.',
      'ضيف التقلية على الملوخية وقدّمها مع الرز والفراخ.',
    ],
    cost: { low: 200, high: 250, label: 'market', unpriced: [] },
  },
  {
    recipe_id: 'egy:mahshi-030',
    name: 'محشي كرنب',
    name_en: 'Stuffed Cabbage',
    category: 'mahshi',
    total_minutes: 120,
    servings: 6,
    nutrition: n(380, 9, 62, 11, 5),
    families: [],
    ingredients: [
      ing('كرنب', ['cabbage'], '1 راس', 25),
      ing('رز', ['أرز', 'rice'], '2 كوباية', 18),
      ing('طماطم', ['tomato'], '500 جم', 12),
      ing('بصل', ['onion'], '2 حبة', 6),
      ing('شبت وبقدونس', ['شبت', 'بقدونس', 'herbs'], 'حزمة', 6),
      ing('صلصة طماطم', ['صلصة'], 'نص كوباية', 6),
      OIL,
      SALT,
    ],
    steps: [
      'افصل ورق الكرنب واسلقه دقيقتين لحد ما يطري.',
      'اخلط الرز مع الطماطم المفرومة والبصل والخضرة والصلصة.',
      'احشي كل ورقة ولفّها صوابع.',
      'رصّها في الحلة وغطيها بشوربة أو مية بملح.',
      'سيبها على نار هادية ساعة لحد ما الرز يستوي.',
    ],
    cost: { low: 70, high: 90, label: 'approx', unpriced: [] },
  },
  {
    recipe_id: 'egy:fatta-044',
    name: 'فتة لحمة',
    name_en: 'Fatta with Beef',
    category: 'meat',
    total_minutes: 90,
    servings: 6,
    nutrition: n(690, 38, 70, 28, 2),
    families: ['wheat', 'milk'],
    ingredients: [
      ing('لحمة', ['beef', 'meat'], '1 كجم', 420),
      ing('رز', ['أرز', 'rice'], '2 كوباية', 18),
      ing('عيش بلدي', ['عيش', 'bread'], '6 أرغفة', 6),
      ing('ثوم', ['garlic'], 'راس', 8),
      ing('خل', ['vinegar'], 'ربع كوباية', 3),
      ing('سمنة', ['ghee'], '3 معالق', 18),
      SALT,
    ],
    steps: [
      'اسلق اللحمة بالبصل والحبهان لحد ما تستوي.',
      'حمّص العيش في الفرن.',
      'شوّح الثوم في السمنة وضيف الخل.',
      'رص العيش وعليه شوربة، وبعدين الرز، وبعدين الصلصة.',
      'وزّع اللحمة على الوش.',
    ],
    cost: { low: 470, high: 560, label: 'market', unpriced: [] },
  },
  {
    recipe_id: 'egy:lentil-soup-051',
    name: 'شوربة عدس أصفر',
    name_en: 'Yellow Lentil Soup',
    category: 'soups',
    total_minutes: 40,
    servings: 4,
    nutrition: n(260, 14, 40, 5, 4),
    families: [],
    ingredients: [
      ing('عدس أصفر', ['عدس', 'lentils'], '300 جم', 18),
      ing('بصل', ['onion'], '1 حبة', 3),
      ing('جزر', ['carrot'], '2 حبة', 4),
      ing('طماطم', ['tomato'], '1 حبة', 3),
      ing('كمون', ['cumin'], '1 معلقة', 2),
      OIL,
      SALT,
    ],
    steps: [
      'اغسل العدس كويس.',
      'شوّح البصل وضيف الجزر والطماطم.',
      'ضيف العدس و6 كوبايات مية وسيبه 25 دقيقة.',
      'اضربه في الخلاط وتبّله بالكمون والملح.',
    ],
    cost: { low: 35, high: 45, label: 'market', unpriced: [] },
  },
  {
    recipe_id: 'egy:foul-063',
    name: 'فول بالطماطم والبيض',
    name_en: 'Foul with Tomato and Eggs',
    category: 'breakfast',
    total_minutes: 20,
    servings: 3,
    nutrition: n(340, 19, 30, 15, 4),
    families: ['egg'],
    ingredients: [
      ing('فول مدمس', ['فول', 'fava'], '1 علبة', 15),
      ing('بيض', ['egg', 'eggs'], '3 بيضات', 18),
      ing('طماطم', ['tomato'], '2 حبة', 5),
      ing('بصل', ['onion'], '1 حبة', 3),
      ing('كمون', ['cumin'], 'نص معلقة', 1),
      OIL,
    ],
    steps: [
      'شوّح البصل والطماطم.',
      'ضيف الفول واهرسه شوية.',
      'اكسر البيض على الوش وغطّي لحد ما يستوي.',
      'رش كمون وقدّمه مع العيش.',
    ],
    cost: { low: 25, high: 35, label: 'market', unpriced: [] },
  },
  {
    recipe_id: 'egy:potato-chicken-075',
    name: 'صينية بطاطس بالفراخ',
    name_en: 'Chicken and Potato Tray',
    category: 'chicken',
    total_minutes: 70,
    servings: 4,
    nutrition: n(560, 36, 42, 26, 5),
    families: [],
    ingredients: [
      ing('فراخ', ['chicken'], '1 كجم', 150),
      ing('بطاطس', ['potato'], '1 كجم', 25),
      ing('بصل', ['onion'], '2 حبة', 6),
      ing('طماطم', ['tomato'], '3 حبات', 8),
      ing('ثوم', ['garlic'], '5 فصوص', 3),
      ing('فلفل ألوان', ['فلفل', 'bell pepper'], '2 حبة', null),
      OIL,
      SALT,
    ],
    steps: [
      'قطّع البطاطس حلقات والبصل والطماطم شرايح.',
      'تبّل الفراخ بالثوم والملح والبهارات.',
      'رص البطاطس والخضار في الصينية والفراخ فوقهم.',
      'ضيف كوباية مية وادخلها فرن 200° ساعة.',
    ],
    cost: { low: 210, high: 260, label: 'approx', unpriced: ['فلفل ألوان'] },
  },
  {
    recipe_id: 'egy:basbousa-090',
    name: 'بسبوسة بالمكسرات',
    name_en: 'Basbousa with Nuts',
    category: 'dessert',
    total_minutes: 50,
    servings: 12,
    nutrition: n(310, 5, 48, 12, 30),
    families: ['wheat', 'milk', 'nut', 'peanut'],
    ingredients: [
      ing('سميد', ['semolina'], '2 كوباية', 20),
      ing('سكر', ['sugar'], '1 كوباية', 15),
      ing('زبادي', ['yogurt'], '1 علبة', 8),
      ing('زبدة', ['butter'], '100 جم', 30),
      ing('فول سوداني', ['peanut', 'مكسرات'], '50 جم', 25),
    ],
    steps: [
      'اخلط السميد والسكر والزبادي والزبدة.',
      'افرده في صينية مدهونة ووزّع المكسرات.',
      'اخبزه 30 دقيقة واسقيه شربات.',
    ],
    cost: { low: 95, high: 120, label: 'market', unpriced: [] },
  },
  // ---- international (Food.com): number ids, no EGP cost, no detail page
  {
    recipe_id: 101,
    name: 'فراخ بالرز والثوم',
    name_en: 'Garlic Chicken and Rice',
    category: 'Chicken',
    total_minutes: 30,
    servings: 4,
    nutrition: n(480, 32, 45, 16, 2),
    families: [],
    cost: null,
    steps: [],
    ingredients: [
      ing('فراخ', ['chicken'], '', null),
      ing('رز', ['أرز', 'rice'], '', null),
      ing('ثوم', ['garlic'], '', null),
      ing('بصل', ['onion'], '', null),
      ing('ليمون', ['lemon'], '', null),
    ],
  },
  {
    recipe_id: 102,
    name: 'أومليت إسباني',
    name_en: 'Spanish Omelette',
    category: 'Breakfast',
    total_minutes: 25,
    servings: 3,
    nutrition: n(290, 14, 20, 17, 2),
    families: ['egg'],
    cost: null,
    steps: [],
    ingredients: [
      ing('بيض', ['egg', 'eggs'], '', null),
      ing('بطاطس', ['potato'], '', null),
      ing('بصل', ['onion'], '', null),
    ],
  },
  {
    recipe_id: 103,
    name: 'مكرونة بالطماطم والريحان',
    name_en: 'Tomato Basil Pasta',
    category: 'Pasta',
    total_minutes: 25,
    servings: 4,
    nutrition: n(410, 12, 70, 9, 7),
    families: ['wheat'],
    cost: null,
    steps: [],
    ingredients: [
      ing('مكرونة', ['pasta'], '', null),
      ing('طماطم', ['tomato'], '', null),
      ing('ثوم', ['garlic'], '', null),
      ing('ريحان', ['basil'], '', null),
    ],
  },
  {
    recipe_id: 104,
    name: 'شوربة فراخ بالثوم',
    name_en: 'Chicken Garlic Soup',
    category: 'Soup',
    total_minutes: 25,
    servings: 3,
    nutrition: n(210, 22, 12, 7, 2),
    families: [],
    cost: null,
    steps: [],
    ingredients: [
      ing('فراخ', ['chicken'], '', null),
      ing('ثوم', ['garlic'], '', null),
      ing('بصل', ['onion'], '', null),
      ing('جزر', ['carrot'], '', null),
    ],
  },
]
