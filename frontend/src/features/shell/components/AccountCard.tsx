import { Link } from 'react-router'
import { ChefAvatar } from '@/components/ui'
import { useSession } from '@/features/auth'

/**
 * "حسابي" at the top of the sidebar / phone menu: the chef avatar, the account name and email.
 * Links to the profile page.
 */
export function AccountCard({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useSession()
  const email = user?.email ?? ''
  const name = email.split('@')[0] || 'حسابك'

  return (
    <Link
      to="/profile"
      onClick={onNavigate}
      aria-label={`حسابي: ${name}`}
      className="flex min-w-0 items-center gap-3 rounded-2xl p-2 transition hover:bg-surface-2/80"
    >
      <ChefAvatar size={46} />
      <span className="flex min-w-0 flex-col">
        <span className="font-display text-xl leading-tight font-bold">حسابي</span>
        <span dir="ltr" className="truncate text-start text-[13px] font-semibold text-fg/85">
          {name}
        </span>
        {email && (
          <span dir="ltr" className="truncate text-start text-xs text-muted">
            {email}
          </span>
        )}
      </span>
    </Link>
  )
}
