import { Sparkles } from 'lucide-react'
import { Card, PizzaLoader } from '@/components/ui'
import { HeroBackdrop } from '@/features/backdrop'

export function ShowcaseHero() {
  return (
    <section className="relative isolate overflow-hidden text-[#FFF5E6]">
      <HeroBackdrop />
      <div className="mx-auto grid min-h-[min(640px,80vh)] max-w-6xl items-center gap-10 px-4 py-20 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F6CF83]/35 bg-white/10 px-3 py-1.5 text-[13px] font-semibold text-[#F6CF83] backdrop-blur-sm">
            <Sparkles className="size-4" aria-hidden />
            مكونات الواجهة · الخطوة 0
          </span>
          <h1 className="mt-5 mb-3 text-[clamp(34px,5.4vw,62px)] font-bold [text-shadow:0_2px_24px_rgb(0_0_0/.35)]">
            اطبخ من اللي عندك،
            <br />
            <span className="text-[#F2BE5C]">وبالجنيه اللي معاك</span>
          </h1>
          <p className="max-w-[50ch] text-[17px] text-[#FFF0DC]/85">
            دي صفحة مؤقتة بنشوف فيها مكونات الفرونت بالثيم والخلفية الحقيقيين، قبل ما نبني الصفحات.
          </p>
        </div>
        <Card className="text-fg">
          <Card.Body className="items-center py-8 text-center">
            <span className="text-xs font-semibold tracking-wide text-muted">شاشة التحميل</span>
            <PizzaLoader size={180} withPlate label="بنجهزلك الوصفات" />
            <p className="font-display text-xl">بنجهزلك الوصفات…</p>
          </Card.Body>
        </Card>
      </div>
    </section>
  )
}
