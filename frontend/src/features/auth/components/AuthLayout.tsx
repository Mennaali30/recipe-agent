import { Outlet } from 'react-router'
import { CalendarDays, Refrigerator, Wallet } from 'lucide-react'
import { Logo } from '@/components/ui'
import { HeroBackdrop } from '@/features/backdrop'
import { ThemeToggle } from '@/features/theme'

const PERKS = [
  { icon: Refrigerator, text: 'قول اللي في تلاجتك، وخد وصفات تقدر تعملها دلوقتي' },
  { icon: Wallet, text: 'تكلفة كل وصفة بالجنيه، وخطة على قد ميزانيتك' },
  { icon: CalendarDays, text: 'خطة وجبات للأسبوع وقايمة مشتريات جاهزة' },
] as const

/**
 * Two-panel layout for every account page: the food photo with the pitch on one side,
 * the form card on the other. On phones the photo becomes a short band on top.
 */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <section className="relative isolate flex min-h-40 flex-col overflow-hidden px-6 py-6 text-[#FFF5E6] lg:min-h-dvh lg:px-12 lg:py-10">
        <HeroBackdrop />
        <Logo className="[&_.text-muted]:text-[#FFF0DC]/75" />
        <div className="mt-auto hidden max-w-md lg:block">
          <h2 className="text-[clamp(30px,3.4vw,46px)] font-bold [text-shadow:0_2px_24px_rgb(0_0_0/.35)]">
            اطبخ من اللي عندك،
            <br />
            <span className="text-[#F2BE5C]">وبالجنيه اللي معاك</span>
          </h2>
          <ul className="mt-6 flex flex-col gap-3">
            {PERKS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-[#FFF0DC]/90">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/12 backdrop-blur-sm">
                  <Icon className="size-[18px] text-[#F2BE5C]" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="relative flex flex-col px-4 py-6 sm:px-8 lg:py-10">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
