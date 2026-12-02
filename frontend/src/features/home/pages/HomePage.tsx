import { useSession } from '@/features/auth'
import { AllergiesCard } from '../components/AllergiesCard'
import { HomeHero } from '../components/HomeHero'
import { PantryAlertsCard } from '../components/PantryAlertsCard'
import { QuickActions } from '../components/QuickActions'

/** First page after login: greeting, quick ask, shortcuts, pantry alerts, allergies. */
export function HomePage() {
  const { user } = useSession()
  // "sara" from "sara@example.com"
  const name = user?.email?.split('@')[0]

  return (
    <div className="flex flex-col gap-5">
      <title>الرئيسية · مطبخك</title>
      <HomeHero name={name} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <QuickActions />
        <div className="flex flex-col gap-5">
          <PantryAlertsCard />
          <AllergiesCard />
        </div>
      </div>
    </div>
  )
}
