import { NavLink } from 'react-router'
import { cn } from '@/lib/cn'
import { BOTTOM_BAR_ITEMS } from '../navigation'

/**
 * Phone bottom bar with the five main areas (hidden from lg up, where the sidebar shows).
 * Docked to the bottom edge like a native tab bar; its padding grows with the safe area
 * (iPhone home indicator / Android gesture bar).
 */
export function BottomNav() {
  return (
    <nav
      aria-label="التنقل السريع"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-1 rounded-t-card border-t border-line bg-surface/95 px-2 pt-1.5 shadow-[0_-10px_30px_-18px_rgb(0_0_0/.45)] lg:hidden"
      style={{ paddingBottom: 'max(0.4rem, env(safe-area-inset-bottom))' }}
    >
      {BOTTOM_BAR_ITEMS.map(({ to, label, shortLabel, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          aria-label={label}
          className={({ isActive }) =>
            cn(
              'flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition',
              isActive ? 'bg-primary text-on-primary' : 'text-muted hover:text-fg',
            )
          }
        >
          <Icon className="size-5" aria-hidden />
          <span aria-hidden className="max-w-full truncate">
            {shortLabel ?? label}
          </span>
        </NavLink>
      ))}
    </nav>
  )
}
