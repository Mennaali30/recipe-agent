import type { PantryItem } from '@/types/api'
import { isEggs, zoneOf, type Zone } from './zones'

export interface GroupedPantry {
  freezer: PantryItem[]
  /** two glass shelves */
  shelves: [PantryItem[], PantryItem[]]
  crisper: PantryItem[]
  door: PantryItem[]
  cupboard: PantryItem[]
  /** eggs go in the door tray */
  eggs: PantryItem | null
}

/** Put every item in its place in the fridge picture (eggs get the tray). */
export function groupItems(items: PantryItem[]): GroupedPantry {
  const out: GroupedPantry = {
    freezer: [],
    shelves: [[], []],
    crisper: [],
    door: [],
    cupboard: [],
    eggs: null,
  }
  let shelfIndex = 0
  for (const item of items) {
    if (!out.eggs && isEggs(item.identity, item.name)) {
      out.eggs = item
      continue
    }
    const zone: Zone = zoneOf(item.identity, item.name)
    if (zone === 'shelf') {
      out.shelves[shelfIndex % 2]?.push(item)
      shelfIndex += 1
    } else {
      out[zone].push(item)
    }
  }
  return out
}
