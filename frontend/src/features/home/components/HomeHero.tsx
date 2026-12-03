import { useNavigate } from 'react-router'
import { ArrowUpLeft, CalendarDays, MilkOff, Soup, Sparkles } from 'lucide-react'
import { HeroBackdrop, RotationLine } from '@/features/backdrop'
import { greeting } from '@/lib/format'

const SUGGESTIONS = [
  { icon: Soup, text: 'عايز أعمل كشري' },
  { icon: CalendarDays, text: 'خطة أسبوع بـ 600 جنيه' },
  { icon: MilkOff, text: 'عندي فراخ ورز وعندي حساسية من اللبن' },
] as const

/** Greeting + "what do you have?" box. Sends the text to the chat page (?q=). */
export function HomeHero({ name }: { name: string | undefined }) {
  const navigate = useNavigate()
  const ask = (text: string) => {
    const q = text.trim()
    navigate(q ? `/chat?q=${encodeURIComponent(q)}` : '/chat')
  }

  return (
    <section className="relative isolate overflow-hidden rounded-card px-5 py-10 text-[#FFF5E6] [clip-path:inset(0_round_var(--radius-card))] sm:px-10 sm:py-14">
      <HeroBackdrop />
      {/* runs down the side together with the top bar's line */}
      <RotationLine axis="y" className="inset-y-6 start-0" />
      <p className="inline-flex items-center gap-2 rounded-full border border-[#F6CF83]/35 bg-black/35 px-3 py-1.5 text-[13px] font-semibold text-[#F6CF83]">
        <Sparkles className="size-4" aria-hidden />
        {greeting()}
        {name ? `، ${name}` : ''}
      </p>
      <h1 className="mt-4 max-w-[18ch] text-[clamp(30px,4.6vw,52px)] font-bold [text-shadow:0_2px_24px_rgb(0_0_0/.35)]">
        عندك إيه في المطبخ <span className="text-[#F2BE5C]">النهارده؟</span>
      </h1>

      <form
        action={(form) => ask(String(form.get('q') ?? ''))}
        className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-white/20 bg-black/45 p-2"
      >
        <label htmlFor="home-ask" className="sr-only">
          اكتب المكونات اللي عندك
        </label>
        <input
          id="home-ask"
          name="q"
          autoComplete="off"
          placeholder="مثلاً: فراخ ورز وثوم، في نص ساعة"
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-[15px] text-white outline-none placeholder:text-white/55"
        />
        <button
          type="submit"
          aria-label="اسأل"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#F2BE5C] text-[#21170C] transition hover:brightness-105"
        >
          <ArrowUpLeft className="size-5" aria-hidden />
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map(({ icon: Icon, text }) => (
          <button
            key={text}
            type="button"
            onClick={() => ask(text)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-black/45 px-3 py-1.5 text-[13px] text-[#F3E3CC] transition hover:border-[#F2BE5C] hover:text-white"
          >
            <Icon className="size-4" aria-hidden />
            {text}
          </button>
        ))}
      </div>
    </section>
  )
}
