import { CalendarDays, ChefHat, House, MessageCircle, Refrigerator, Store } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'
import { ChefAvatar } from '@/components/ui'

export interface NavItem {
  to: string
  label: string
  /** one line under the label (top bar page title, home quick actions) */
  description: string
  /** any SVG icon component (Lucide icons; the chef avatar for حسابي) */
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** shorter label for the phone bottom bar, where space is tight */
  shortLabel?: string
  /** listed in the sidebar / phone menu (default true); false when the menu shows it another way */
  inMenu?: boolean
  /** shown in the phone bottom bar (max 5) */
  inBottomBar?: boolean
}

export interface NavSection {
  /** section heading; none for the main list */
  title?: string
  items: NavItem[]
}

/** Every area of the app, in sidebar order. One place to add a page to the navigation. */
export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      {
        to: '/',
        label: 'الرئيسية',
        description: 'ملخص مطبخك النهارده',
        icon: House,
        inBottomBar: true,
      },
      {
        to: '/chat',
        label: 'اسأل مطبخك',
        shortLabel: 'اسأل',
        description: 'قول اللي عندك وخد وصفات على طول',
        icon: MessageCircle,
        inBottomBar: true,
      },
      {
        to: '/recipes',
        label: 'الوصفات',
        description: 'دوّر بالمكونات أو باسم الأكلة، بالتكلفة',
        icon: ChefHat,
        inBottomBar: true,
      },
      {
        to: '/pantry',
        label: 'مطبخي',
        description: 'التلاجة والدولاب وتواريخ الصلاحية',
        icon: Refrigerator,
        inBottomBar: true,
      },
      {
        to: '/meal-plans',
        label: 'خطة الوجبات',
        shortLabel: 'الخطة',
        description: 'خطة الأسبوع على قد ميزانيتك وقايمة المشتريات',
        icon: CalendarDays,
        inBottomBar: true,
      },
    ],
  },
  {
    title: 'لمشروعك',
    items: [
      {
        to: '/business',
        label: 'وضع البيزنس',
        description: 'تكلفة المنيو والربح ونقطة التعادل',
        icon: Store,
      },
    ],
  },
  {
    title: 'الحساب',
    items: [
      {
        to: '/profile',
        label: 'حسابي',
        description: 'البيانات والحساسيات والباسورد',
        icon: ChefAvatar,
        // the account card at the top of the menu already links here
        inMenu: false,
      },
    ],
  },
]

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items)
export const BOTTOM_BAR_ITEMS: NavItem[] = NAV_ITEMS.filter((i) => i.inBottomBar)
