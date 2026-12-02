import { Link } from 'react-router'
import { Logo } from '@/components/ui'
import { SidebarNav } from './SidebarNav'

/** Desktop sidebar (lg and up): logo, navigation, a small note at the bottom. */
export function Sidebar() {
  return (
    <aside
      aria-label="القائمة الجانبية"
      className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-64 shrink-0 flex-col gap-8 rounded-card p-4 glass lg:flex"
    >
      <Link to="/" className="rounded-xl px-2 pt-2" aria-label="مطبخك، الرئيسية">
        <Logo />
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav />
      </div>
      <p className="px-3 text-xs leading-relaxed text-muted">
        الأسعار والسعرات تقريبية. راجع ملصقات المنتجات لو عندك حساسية.
      </p>
    </aside>
  )
}
