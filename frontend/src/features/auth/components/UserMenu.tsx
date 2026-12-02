import { LogOut } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useAuthActions } from '../hooks/useAuthActions'
import { useSession } from '../hooks/useSession'

/** Logged-in user's initial + email, and a log-out button. Renders nothing when logged out. */
export function UserMenu() {
  const { status, user } = useSession()
  const { signOut } = useAuthActions()
  if (status !== 'authenticated' || !user) return null

  const label = user.email ?? user.user_id
  return (
    <div className="flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1 ps-1 pe-1.5">
      <span
        aria-hidden
        className="grid size-8 place-items-center rounded-full bg-primary font-display text-sm font-bold text-on-primary uppercase"
      >
        {label.charAt(0)}
      </span>
      <span dir="ltr" className="hidden max-w-[16ch] truncate text-[13px] font-medium sm:block">
        {label}
      </span>
      <IconButton size="sm" label="تسجيل الخروج" onClick={signOut} className="border-0">
        <LogOut />
      </IconButton>
    </div>
  )
}
