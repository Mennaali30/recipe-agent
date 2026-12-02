import { PizzaLoader } from '@/components/ui'

/** Full-area loading state (route Suspense fallback). */
export function PageLoader({ label = 'بنجهزلك الصفحة…' }: { label?: string }) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <PizzaLoader size={140} withPlate label={label} />
        <p className="font-display text-lg">{label}</p>
      </div>
    </div>
  )
}
