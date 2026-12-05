import { LogOut } from 'lucide-react'
import { useAuthActions } from '@/features/auth'

/** "تسجيل الخروج" row, styled like the navigation links. Used in the sidebar and the phone menu. */
export function SignOutButton() {
  const { signOut } = useAuthActions()
  return (
    <button
      type="button"
      onClick={signOut}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-[15px] font-medium text-bad-ink transition hover:bg-bad/8"
    >
      <LogOut className="size-5 shrink-0" aria-hidden />
      تسجيل الخروج
    </button>
  )
}
