import { useMutationState } from '@tanstack/react-query'
import { UserRound } from 'lucide-react'
import { Card, PizzaLoader } from '@/components/ui'
import { ErrorFallback } from '@/components/layout'
import { useSession } from '@/features/auth'
import { useProfileQuery } from '../api/queries'
import { AccountCard } from '../components/AccountCard'
import { AllergiesEditor } from '../components/AllergiesEditor'
import { DataCard } from '../components/DataCard'
import { PreferencesForm } from '../components/PreferencesForm'
import { resetKey } from '../hooks/useProfileActions'

/** "حسابي": account and password, allergies, kitchen preferences, data. */
export function ProfilePage() {
  const { user } = useSession()
  const profile = useProfileQuery(user?.user_id)
  // The form keeps its own drafts; it is re-seeded from the server only after a reset.
  const resets = useMutationState({
    filters: { mutationKey: resetKey(user?.user_id ?? ''), status: 'success' },
  }).length

  return (
    <div className="flex flex-col gap-5">
      <title>حسابي · مطبخك</title>
      <Card>
        <Card.Body className="flex-row items-center gap-3 p-5 sm:p-7">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary shadow-soft">
            <UserRound className="size-6" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-bold">حسابي</h1>
            <p className="text-sm text-muted">
              بياناتك وحساسياتك وتفضيلاتك، وكلها بتأثر على الوصفات والخطط
            </p>
          </div>
        </Card.Body>
      </Card>

      {profile.isPending || !user ? (
        <div className="grid min-h-[40vh] place-items-center">
          <PizzaLoader size={110} withPlate label="بنجيب بياناتك" />
        </div>
      ) : profile.isError ? (
        <ErrorFallback error={profile.error} resetErrorBoundary={() => void profile.refetch()} />
      ) : (
        // grid-cols-1 = minmax(0,1fr): the column may shrink to the screen on small phones
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-5">
            <AllergiesEditor userId={user.user_id} allergies={profile.data.allergies} />
            <PreferencesForm key={resets} profile={profile.data} />
          </div>
          <div className="flex min-w-0 flex-col gap-5">
            <AccountCard me={user} />
            <DataCard userId={user.user_id} />
          </div>
        </div>
      )}
    </div>
  )
}
