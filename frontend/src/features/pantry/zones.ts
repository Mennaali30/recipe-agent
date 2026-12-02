import {
  Apple,
  Bean,
  Beef,
  Candy,
  Carrot,
  Cherry,
  Citrus,
  Coffee,
  CupSoda,
  Droplet,
  Drumstick,
  Egg,
  Fish,
  Leaf,
  Milk,
  Package,
  Salad,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

/**
 * Where an item sits in the fridge picture. The backend has no location field, so it is
 * decided here from the item's identity (the backend's ingredient key) or its name.
 */
export type Zone = 'freezer' | 'shelf' | 'crisper' | 'door' | 'cupboard'

const ZONE_KEYS: Record<Exclude<Zone, 'shelf'>, string[]> = {
  freezer: [
    'chicken',
    'beef',
    'minced',
    'meat',
    'fish',
    'tilapia',
    'shrimp',
    'gizzard',
    'peas',
    'فراخ',
    'لحم',
    'سمك',
    'جمبري',
    'بسلة',
  ],
  door: [
    'milk',
    'juice',
    'water',
    'ketchup',
    'mayonnaise',
    'soy_sauce',
    'tahini',
    'sauce',
    'لبن',
    'عصير',
    'مية',
    'طحينة',
    'كاتشب',
    'مايونيز',
  ],
  crisper: [
    'tomato',
    'carrot',
    'cucumber',
    'lettuce',
    'pepper',
    'lemon',
    'orange',
    'apple',
    'banana',
    'eggplant',
    'zucchini',
    'okra',
    'molokhia',
    'spinach',
    'herbs',
    'arugula',
    'cabbage',
    'طماطم',
    'جزر',
    'خيار',
    'خس',
    'فلفل',
    'ليمون',
    'برتقان',
    'تفاح',
    'موز',
    'كوسة',
    'باذنجان',
    'بامية',
    'ملوخية',
    'سبانخ',
    'بقدونس',
    'كزبرة',
    'شبت',
    'كرنب',
  ],
  cupboard: [
    'rice',
    'pasta',
    'lentils',
    'chickpeas',
    'fava',
    'flour',
    'sugar',
    'oil',
    'salt',
    'spices',
    'cumin',
    'tea',
    'coffee',
    'bread',
    'oats',
    'honey',
    'tomato_paste',
    'onion',
    'garlic',
    'potato',
    'رز',
    'أرز',
    'مكرونة',
    'عدس',
    'حمص',
    'فول',
    'دقيق',
    'سكر',
    'زيت',
    'ملح',
    'بهارات',
    'كمون',
    'شاي',
    'قهوة',
    'عيش',
    'شوفان',
    'عسل',
    'صلصة',
    'بصل',
    'ثوم',
    'بطاطس',
  ],
}

function hasKey(text: string, keys: string[]) {
  return keys.some((k) => text.includes(k))
}

export function zoneOf(identity: string, name: string): Zone {
  const text = `${identity} ${name}`.toLowerCase()
  // order matters: "tomato_paste" / "spices_black_pepper" are dry (cupboard),
  // while "tomato" / "pepper" are fresh (crisper)
  if (hasKey(text, ['tomato_paste', 'صلصة', 'spices', 'بهارات', 'فلفل أسود'])) return 'cupboard'
  if (hasKey(text, ZONE_KEYS.freezer)) return 'freezer'
  if (hasKey(text, ZONE_KEYS.door)) return 'door'
  if (hasKey(text, ZONE_KEYS.crisper)) return 'crisper'
  if (hasKey(text, ZONE_KEYS.cupboard)) return 'cupboard'
  return 'shelf' // dairy, leftovers, anything else that is kept cold
}

export function isEggs(identity: string, name: string): boolean {
  return /\beggs?\b|بيض/.test(`${identity} ${name}`.toLowerCase())
}

const ICONS: [string[], LucideIcon][] = [
  [['milk', 'لبن', 'حليب'], Milk],
  [['egg', 'بيض'], Egg],
  [['chicken', 'فراخ'], Drumstick],
  [['beef', 'meat', 'minced', 'لحم'], Beef],
  [['fish', 'tilapia', 'shrimp', 'سمك', 'جمبري'], Fish],
  [['yogurt', 'juice', 'زبادي', 'عصير'], CupSoda],
  [['tomato', 'طماطم'], Cherry],
  [['carrot', 'جزر'], Carrot],
  [['lemon', 'orange', 'ليمون', 'برتقان'], Citrus],
  [['apple', 'تفاح'], Apple],
  [['lettuce', 'salad', 'خس', 'سلطة'], Salad],
  [['herbs', 'spinach', 'molokhia', 'pepper', 'بقدونس', 'ملوخية', 'فلفل', 'سبانخ'], Leaf],
  [['rice', 'pasta', 'flour', 'wheat', 'bread', 'رز', 'أرز', 'مكرونة', 'دقيق', 'عيش'], Wheat],
  [['lentil', 'bean', 'chickpea', 'fava', 'peas', 'عدس', 'فول', 'حمص', 'بسلة'], Bean],
  [['oil', 'زيت'], Droplet],
  [['sugar', 'honey', 'سكر', 'عسل'], Candy],
  [['tea', 'coffee', 'شاي', 'قهوة'], Coffee],
]

export function iconOf(identity: string, name: string): LucideIcon {
  const text = `${identity} ${name}`.toLowerCase()
  return ICONS.find(([keys]) => hasKey(text, keys))?.[1] ?? Package
}

/** Accent colour per zone, for the lid of the jar. */
export const ZONE_COLOR: Record<Zone, string> = {
  freezer: '#5B8DB8',
  shelf: '#8A6FB0',
  crisper: '#3D957A',
  door: '#D7962A',
  cupboard: '#B0703F',
}
