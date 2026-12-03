import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { BadgeCheck, ChevronDown, LogOut, Moon, Sun, UserRound } from 'lucide-react'
import { useAuthActions, useSession } from '@/features/auth'
import { useResolvedTheme, useThemeStore } from '@/features/theme'
import { cn } from '@/lib/cn'

const ITEM =
  'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm transition hover:bg-surface-2 focus-visible:bg-surface-2'

/**
 * The account button of the top bar: your initial; it opens a small menu with your email,
 * "حسابي", the light/dark switch and log out. Closes on Escape, outside click or a choice.
 */
export function AccountMenu() {
  const { status, user } = useSession()
  const { signOut } = useAuthActions()
  const theme = useResolvedTheme()
  const setPreference = useThemeStore((s) => s.setPreference)
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    // move focus into the menu for keyboard users
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (status !== 'authenticated' || !user) return null
  const label = user.email ?? user.user_id
  const isDark = theme === 'dark'
  const close = () => setOpen(false)

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`حسابك: ${label}`}
        onClick={() => setOpen((o) => !o)}
        className="group/acc flex items-center gap-1 rounded-full border border-line bg-surface/80 p-1 pe-2 transition hover:border-primary/60"
      >
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-primary font-display text-sm font-bold text-on-primary uppercase ring-2 ring-primary/25 transition group-hover/acc:ring-primary/50"
        >
          {label.charAt(0)}
        </span>
        <ChevronDown
          className={cn(
            'size-4 text-muted transition-transform duration-200',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="حسابك"
          className="absolute end-0 top-[calc(100%+0.5rem)] z-30 w-64 origin-top-left animate-[mk-pop_160ms_ease-out] rounded-2xl border border-line bg-surface p-1.5 shadow-soft motion-reduce:animate-none"
        >
          <div className="flex items-center gap-2.5 border-b border-line/70 px-3 pt-2 pb-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-on-primary uppercase">
              {label.charAt(0)}
            </span>
            <div className="min-w-0">
              <p dir="ltr" className="truncate text-start text-[13px] font-semibold">
                {label}
              </p>
              {user.verified && (
                <p className="flex items-center gap-1 text-xs text-ok-ink">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  الإيميل متأكد
                </p>
              )}
            </div>
          </div>
          <div className="pt-1.5">
            <Link to="/profile" role="menuitem" onClick={close} className={ITEM}>
              <UserRound className="size-4 text-muted" aria-hidden />
              حسابي
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => setPreference(isDark ? 'light' : 'dark')}
              className={ITEM}
            >
              {isDark ? (
                <Sun className="size-4 text-muted" aria-hidden />
              ) : (
                <Moon className="size-4 text-muted" aria-hidden />
              )}
              {isDark ? 'الوضع الفاتح' : 'الوضع الغامق'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close()
                signOut()
              }}
              className={cn(ITEM, 'text-bad-ink hover:bg-bad/8')}
            >
              <LogOut className="size-4" aria-hidden />
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
