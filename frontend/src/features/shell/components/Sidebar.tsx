import { AccountCard } from './AccountCard'
import { SidebarNav } from './SidebarNav'
import { SignOutButton } from './SignOutButton'

/** Desktop sidebar (lg and up): your account, navigation, log out, a small note at the bottom. */
export function Sidebar() {
  return (
    <aside
      aria-label="القائمة الجانبية"
      className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-64 shrink-0 flex-col gap-6 rounded-card p-4 glass lg:flex"
    >
      <AccountCard />
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        <SidebarNav />
        <SignOutButton />
      </div>
      <p className="px-3 text-xs leading-relaxed text-muted">
        الأسعار والسعرات تقريبية. راجع ملصقات المنتجات لو عندك حساسية.
      </p>
    </aside>
  )
}
