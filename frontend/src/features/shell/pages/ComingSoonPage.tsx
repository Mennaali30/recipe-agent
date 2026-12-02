import { Link, useLocation } from 'react-router'
import { ArrowLeft, Check } from 'lucide-react'
import { Card, PizzaLoader } from '@/components/ui'
import { NAV_ITEMS } from '../navigation'

/** What each area will offer, from the backend API (docs/api.md). */
const PLANNED: Record<string, string[]> = {
  '/chat': [
    'اكتب المكونات بالعربي أو بالإنجليزي',
    'وصفات بالخطوات والتكلفة',
    'تأكيد قبل أي تغيير في مطبخك',
  ],
  '/recipes': [
    'بحث بالمكونات اللي عندك',
    'بحث باسم الأكلة (كشري، ملوخية…)',
    'تكلفة الوصفة بالجنيه',
  ],
  '/pantry': [
    'تلاجة ودولاب تفاعليين',
    'تنبيه بالحاجات اللي قربت تنتهي',
    'ضيف واستخدم وارمي بسهولة',
  ],
  '/meal-plans': [
    'خطة للأسبوع على قد ميزانيتك',
    'غيّر وجبة أو اطلب خطة أرخص',
    'قايمة مشتريات واحدة',
  ],
  '/business': ['تكلفة المنيو والوجبة', 'هامش الربح والسعر المقترح', 'نقطة التعادل'],
  '/profile': ['بياناتك وحجم الأسرة والميزانية', 'الحساسيات المحفوظة', 'تغيير الباسورد'],
}

/** Placeholder for areas that are not built yet, so the navigation already works end to end. */
export function ComingSoonPage() {
  const { pathname } = useLocation()
  const item = NAV_ITEMS.find((i) => i.to === pathname)
  const Icon = item?.icon
  const planned = PLANNED[pathname] ?? []

  return (
    <div className="grid min-h-[70vh] place-items-center">
      <title>{`${item?.label ?? 'قريباً'} · مطبخك`}</title>
      <Card className="w-full max-w-xl">
        <Card.Body className="items-center gap-5 py-10 text-center">
          <div className="relative">
            <PizzaLoader size={110} withPlate />
            {Icon && (
              <span className="absolute -end-2 -bottom-2 grid size-11 place-items-center rounded-2xl bg-primary text-on-primary shadow-soft">
                <Icon className="size-5" aria-hidden />
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold tracking-wide text-primary-ink">قريباً</span>
            <h1 className="text-3xl font-bold">{item?.label}</h1>
            <p className="text-muted">{item?.description}</p>
          </div>
          {planned.length > 0 && (
            <ul className="flex w-full max-w-sm flex-col gap-2 text-start">
              {planned.map((line) => (
                <li
                  key={line}
                  className="flex items-center gap-2.5 rounded-xl bg-surface-2/70 px-3 py-2 text-sm"
                >
                  <Check className="size-4 shrink-0 text-tertiary-ink" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-semibold text-primary-ink hover:underline"
          >
            ارجع للرئيسية
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
        </Card.Body>
      </Card>
    </div>
  )
}
