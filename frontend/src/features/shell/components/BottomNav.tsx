import { NavLink } from 'react-router'
import { cn } from '@/lib/cn'
import { BOTTOM_BAR_ITEMS } from '../navigation'

/** Phone bottom bar with the five main areas (hidden from lg up, where the sidebar shows). */
export function BottomNav() {
  return (
    <nav
      aria-label="التنقل السريع"
      className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-card p-1.5 glass lg:hidden"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {BOTTOM_BAR_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition',
              isActive ? 'bg-primary text-on-primary' : 'text-muted hover:text-fg',
            )
          }
        >
          <Icon className="size-5" aria-hidden />
          <span className="truncate">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
