import { Hourglass, ShieldCheck } from 'lucide-react'
import { PizzaLoader, Skeleton } from '@/components/ui'
import { ApiError, errorMessage } from '@/lib/api'
import { ShowcaseSection } from './ShowcaseSection'

// Real errors in the backend's shape, to show how they read in Arabic.
const QUOTA = ApiError.fromResponse(429, {
  error: { code: 'rate_limited', message: 'Gemini free quota is used up for now.' },
})

export function FeedbackDemo() {
  return (
    <ShowcaseSection title="التحميل والرسايل">
      <div className="flex items-end gap-6">
        <PizzaLoader size="sm" />
        <PizzaLoader size="md" />
        <PizzaLoader size={96} withPlate />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div
        className="flex gap-2.5 rounded-2xl border border-bad/35 bg-bad/10 p-3 text-[13.5px]"
        role="alert"
      >
        <Hourglass className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden />
        <p>{errorMessage(QUOTA)}</p>
      </div>
      <div className="flex gap-2.5 rounded-2xl border border-tertiary/35 bg-tertiary/10 p-3 text-[13.5px]">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-tertiary" aria-hidden />
        <p>
          طبقنا حساسيتك من <b>اللبن</b> على كل النتايج. راجع ملصقات المنتجات دايماً.
        </p>
      </div>
    </ShowcaseSection>
  )
}
